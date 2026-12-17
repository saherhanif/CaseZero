import type { Request, Response } from "express";
import mongoose from "mongoose";

import GameModel from "../models/game.model";
import CaseModel from "../models/case.model";

import { evaluateMotive } from "../services/ai.service";

import type { ScoreBreakdown } from "../types/accusation.types";

function calculateScore(
  correctSuspect: boolean,
  correctMotive: boolean,
  selectedEvidenceIds: string[],
  requiredEvidenceIds: string[]
): ScoreBreakdown {
  const suspectScore = correctSuspect ? 60 : 0;

  const uniqueRequiredIds = [...new Set(requiredEvidenceIds)];

  const matchingEvidence = uniqueRequiredIds.filter((id) => selectedEvidenceIds.includes(id));

  const evidenceScore = uniqueRequiredIds.length > 0 ? Math.round((matchingEvidence.length / uniqueRequiredIds.length) * 30) : 0;

  const motiveScore = correctMotive ? 10 : 0;

  return {
    suspectScore,
    evidenceScore,
    motiveScore,
    totalScore: suspectScore + evidenceScore + motiveScore
  };
}

export async function submitAccusation(req: Request, res: Response) {
  try {
    const { gameId } = req.params;
    const { suspectId, motive, evidenceIds } = req.body ?? {};

    // Validate game ID
    if (typeof gameId !== "string" || !mongoose.isValidObjectId(gameId)) {
      res.status(400).json({
        message: "Invalid game ID"
      });
      return;
    }

    // Validate suspect
    if (typeof suspectId !== "string" || !suspectId.trim()) {
      res.status(400).json({
        message: "Invalid suspect ID"
      });
      return;
    }

    // Validate motive
    if (typeof motive !== "string" || !motive.trim() || motive.trim().length > 2000) {
      res.status(400).json({
        message: "Motive must contain 1-2000 characters"
      });
      return;
    }

    // Validate evidence
    if (!Array.isArray(evidenceIds) || evidenceIds.length === 0 || !evidenceIds.every((id) => typeof id === "string" && id.trim().length > 0)) {
      res.status(400).json({
        message: "Select at least one supporting evidence item"
      });
      return;
    }

    // Prevent duplicate evidence IDs
    const selectedEvidenceIds: string[] = [...new Set<string>(evidenceIds)];

    // Retrieve game
    const game = await GameModel.findById(gameId);

    if (!game) {
      res.status(404).json({
        message: "Game not found"
      });
      return;
    }

    // Prevent multiple accusations
    if (game.status !== "in_progress") {
      res.status(400).json({
        message: "This investigation has already ended"
      });
      return;
    }

    // Retrieve case including private solution
    const caseData = await CaseModel.findById(game.caseId).select("+solution");

    if (!caseData || !caseData.solution) {
      res.status(404).json({
        message: "Case solution not found"
      });
      return;
    }

    // Verify suspect belongs to the case
    const suspect = caseData.suspects.find((item) => item.id === suspectId);

    if (!suspect) {
      res.status(404).json({
        message: "Suspect not found"
      });
      return;
    }

    // Verify all evidence belongs to the case
    const validEvidence = selectedEvidenceIds.every((id) => caseData.evidence.some((item) => item.id === id));

    if (!validEvidence) {
      res.status(400).json({
        message: "Invalid supporting evidence"
      });
      return;
    }

    // Verify all evidence has been collected
    const collectedEvidence = selectedEvidenceIds.every((id) => game.discoveredEvidenceIds.includes(id));

    if (!collectedEvidence) {
      res.status(403).json({
        message: "You can only submit collected evidence"
      });
      return;
    }

    // Evaluate the selected suspect
    const isCorrect = suspectId === caseData.solution.culpritId;

    // Evaluate motive only when the correct suspect was selected
    const motiveCorrect = isCorrect
      ? await evaluateMotive({
          actualMotive: caseData.solution.motive,
          submittedMotive: motive.trim()
        })
      : false;

    // Calculate final score
    const scoreBreakdown = calculateScore(isCorrect, motiveCorrect, selectedEvidenceIds, caseData.solution.requiredEvidenceIds);

    // Save final accusation and complete investigation
    const updatedGame = await GameModel.findOneAndUpdate(
      {
        _id: game._id,
        status: "in_progress"
      },
      {
        $set: {
          accusation: {
            suspectId,
            motive: motive.trim(),
            evidenceIds: selectedEvidenceIds,
            isCorrect,
            motiveCorrect
          },
          status: isCorrect ? "solved" : "failed",
          score: scoreBreakdown.totalScore,
          completedAt: new Date()
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedGame) {
      res.status(409).json({
        message: "Investigation has already been completed"
      });
      return;
    }

    res.json({
      message: "Final accusation submitted successfully",
      gameId: updatedGame._id,
      status: updatedGame.status,
      isCorrect,
      motiveCorrect,
      score: updatedGame.score,
      scoreBreakdown,
      completedAt: updatedGame.completedAt
    });
  } catch (error) {
    console.error("Submit accusation error:", error);

    res.status(500).json({
      message: "Failed to submit final accusation"
    });
  }
}

export async function getAccusationResult(req: Request, res: Response) {
  try {
    const { gameId } = req.params;

    if (typeof gameId !== "string" || !mongoose.isValidObjectId(gameId)) {
      res.status(400).json({
        message: "Invalid game ID"
      });
      return;
    }

    const game = await GameModel.findById(gameId);

    if (!game) {
      res.status(404).json({
        message: "Game not found"
      });
      return;
    }

    // Prevent revealing the solution before completion
    if (game.status === "in_progress" || !game.accusation) {
      res.status(403).json({
        message: "Complete the investigation first"
      });
      return;
    }

    const caseData = await CaseModel.findById(game.caseId).select("+solution");

    if (!caseData || !caseData.solution) {
      res.status(404).json({
        message: "Case solution not found"
      });
      return;
    }

    // Retrieve the actual culprit
    const culprit = caseData.suspects.find((suspect) => suspect.id === caseData.solution.culpritId);

    // Retrieve the accused suspect
    const accusedSuspect = caseData.suspects.find((suspect) => suspect.id === game.accusation?.suspectId);

    // Calculate investigation duration
    const durationSeconds = game.completedAt ? Math.max(0, Math.floor((game.completedAt.getTime() - game.startedAt.getTime()) / 1000)) : 0;

    const scoreBreakdown = calculateScore(
      game.accusation.isCorrect,
      game.accusation.motiveCorrect,
      game.accusation.evidenceIds,
      caseData.solution.requiredEvidenceIds
    );

    res.json({
      gameId: game._id,
      caseTitle: caseData.title,
      difficulty: caseData.difficulty,
      status: game.status,
      score: game.score,
      scoreBreakdown,
      durationSeconds,

      accusation: {
        suspectId: game.accusation.suspectId,
        suspectName: accusedSuspect?.name || "Unknown suspect",
        motive: game.accusation.motive,
        evidenceIds: game.accusation.evidenceIds,
        isCorrect: game.accusation.isCorrect,
        motiveCorrect: game.accusation.motiveCorrect
      },

      solution: {
        culpritId: caseData.solution.culpritId,
        culpritName: culprit?.name || "Unknown suspect",
        motive: caseData.solution.motive,
        explanation: caseData.solution.explanation,
        requiredEvidenceIds: caseData.solution.requiredEvidenceIds
      },

      statistics: {
        suspectsQuestioned: game.interrogatedSuspectIds.length,
        totalSuspects: caseData.suspects.length,
        evidenceCollected: game.discoveredEvidenceIds.length,
        totalEvidence: caseData.evidence.length,
        locationsExplored: game.visitedLocationIds.length,
        totalLocations: caseData.locations.length
      },

      evidenceReview: caseData.evidence
        .filter((item) => caseData.solution.requiredEvidenceIds.includes(item.id))
        .map((item) => ({
          id: item.id,
          name: item.name,
          collected: game.discoveredEvidenceIds.includes(item.id),
          submitted: game.accusation?.evidenceIds.includes(item.id) ?? false
        })),

      startedAt: game.startedAt,
      completedAt: game.completedAt
    });
  } catch (error) {
    console.error("Get accusation result error:", error);

    res.status(500).json({
      message: "Failed to retrieve investigation results"
    });
  }
}

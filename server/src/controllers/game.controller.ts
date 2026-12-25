import type { Request, Response } from "express";

import CaseModel from "../models/case.model";
import GameModel from "../models/game.model";
import mongoose from "mongoose";
import { selectAvailableCase } from "../services/caseLibrary.service";

export async function startGame(req: Request, res: Response) {
  try {
    const { difficulty } = req.body;

    if (difficulty !== "easy" && difficulty !== "medium" && difficulty !== "hard") {
      res.status(400).json({
        message: "Invalid difficulty"
      });
      return;
    }

    // Randomly select an approved and available case
    const selectedCase = await selectAvailableCase(difficulty);

    if (!selectedCase) {
      res.status(404).json({
        message: "No cases available for this difficulty"
      });
      return;
    }

    // Create a new investigation
    const game = await GameModel.create({
      caseId: selectedCase._id,
      hintsRemaining: difficulty === "easy" ? -1 : difficulty === "medium" ? 3 : 0
    });

    // Update the case's play counter
    try {
      await CaseModel.updateOne(
        { _id: selectedCase._id },
        {
          $inc: {
            "library.timesPlayed": 1
          }
        }
      );
    } catch (error) {
      console.error("Failed to update case play counter:", error);
    }

    res.status(201).json({
      message: "Investigation started successfully",
      gameId: game._id,
      caseId: selectedCase._id,
      title: selectedCase.title,
      difficulty: selectedCase.difficulty
    });
  } catch (error) {
    console.error("Start game error:", error);

    res.status(500).json({
      message: "Failed to start investigation"
    });
  }
}

export async function getGame(req: Request, res: Response) {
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

    const caseData = await CaseModel.findById(game.caseId);

    if (!caseData) {
      res.status(404).json({
        message: "Case not found"
      });
      return;
    }

    res.json({
      gameId: game._id,
      status: game.status,
      hintsRemaining: game.hintsRemaining,
      startedAt: game.startedAt,
      discoveredEvidenceIds: game.discoveredEvidenceIds,
      interrogatedSuspectIds: game.interrogatedSuspectIds,
      visitedLocationIds: game.visitedLocationIds,
      notes: game.notes,
      score: game.score,

      case: {
        id: caseData._id,
        title: caseData.title,
        description: caseData.description,
        difficulty: caseData.difficulty,
        victim: caseData.victim,

        suspects: caseData.suspects.map((suspect) => ({
          id: suspect.id,
          name: suspect.name,
          age: suspect.age,
          occupation: suspect.occupation,
          relationship: suspect.relationship,
          description: suspect.description
        })),

        locations: caseData.locations,

        totalEvidence: caseData.evidence.length
      }
    });
  } catch (error) {
    console.error("Get game error:", error);

    res.status(500).json({
      message: "Failed to retrieve game"
    });
  }
}

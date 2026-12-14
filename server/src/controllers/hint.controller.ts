import type { Request, Response } from "express";
import mongoose from "mongoose";

import GameModel from "../models/game.model";
import CaseModel from "../models/case.model";
import InterrogationModel from "../models/interrogation.model";

import { generateHint } from "../services/ai.service";

import type { HintContext } from "../types/hint.types";

export async function requestHint(req: Request, res: Response) {
  try {
    const { gameId } = req.params;

    // Validate game ID
    if (typeof gameId !== "string" || !mongoose.isValidObjectId(gameId)) {
      res.status(400).json({
        message: "Invalid game ID"
      });
      return;
    }

    // Retrieve game
    const game = await GameModel.findById(gameId);

    if (!game) {
      res.status(404).json({
        message: "Game not found"
      });
      return;
    }

    // Check investigation status
    if (game.status !== "in_progress") {
      res.status(400).json({
        message: "This investigation has ended"
      });
      return;
    }

    // Retrieve case
    const caseData = await CaseModel.findById(game.caseId);

    if (!caseData) {
      res.status(404).json({
        message: "Case not found"
      });
      return;
    }

    // Check whether hints are allowed
    if (caseData.difficulty === "hard" || game.hintsRemaining === 0) {
      res.status(403).json({
        message: "No hints remaining"
      });
      return;
    }

    // Retrieve previous interrogations
    const interrogations = await InterrogationModel.find({
      gameId: game._id
    });

    // Prepare safe investigation context
    const context: HintContext = {
      caseTitle: caseData.title,
      caseDescription: caseData.description,
      difficulty: caseData.difficulty,

      suspects: caseData.suspects.map((suspect) => ({
        name: suspect.name,
        description: suspect.description,
        questioned: game.interrogatedSuspectIds.includes(suspect.id)
      })),

      locations: caseData.locations.map((location) => ({
        name: location.name,
        description: location.description,
        explored: game.visitedLocationIds.includes(location.id)
      })),

      collectedEvidence: caseData.evidence
        .filter((evidence) => game.discoveredEvidenceIds.includes(evidence.id))
        .map((evidence) => ({
          name: evidence.name,
          description: evidence.description
        })),

      conversations: interrogations.map((interrogation) => ({
        suspectName: caseData.suspects.find((suspect) => suspect.id === interrogation.suspectId)?.name || "Unknown suspect",

        messages: interrogation.messages.slice(-10).map((message) => ({
          role: message.role,
          content: message.content
        }))
      })),

      notes: game.notes.slice(-10).map((note) => note.content)
    };

    // Generate the AI hint
    const hint = await generateHint(context);

    // Easy difficulty: unlimited hints
    if (caseData.difficulty === "easy" && game.hintsRemaining === -1) {
      const activeGame = await GameModel.findOne({
        _id: game._id,
        status: "in_progress",
        hintsRemaining: -1
      });

      if (!activeGame) {
        res.status(409).json({
          message: "Investigation is no longer active"
        });
        return;
      }

      res.json({
        hint,
        hintsRemaining: -1
      });
      return;
    }

    // Medium difficulty: consume one hint
    const updatedGame = await GameModel.findOneAndUpdate(
      {
        _id: game._id,
        status: "in_progress",
        hintsRemaining: { $gt: 0 }
      },
      {
        $inc: {
          hintsRemaining: -1
        }
      },
      { new: true }
    );

    if (!updatedGame) {
      res.status(409).json({
        message: "No hints remaining or investigation is no longer active"
      });
      return;
    }

    res.json({
      hint,
      hintsRemaining: updatedGame.hintsRemaining
    });
  } catch (error) {
    console.error("Request hint error:", error);

    res.status(500).json({
      message: "Failed to generate hint"
    });
  }
}

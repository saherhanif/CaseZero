import type { Request, Response } from "express";
import mongoose from "mongoose";

import GameModel from "../models/game.model";
import CaseModel from "../models/case.model";

export async function collectEvidence(
  req: Request,
  res: Response
) {
  try {
    const { gameId, evidenceId } = req.params;

    // Validate IDs
    if (
      typeof gameId !== "string" ||
      !mongoose.isValidObjectId(gameId) ||
      typeof evidenceId !== "string"
    ) {
      res.status(400).json({
        message: "Invalid game or evidence ID"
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

    // Check game status
    if (game.status !== "in_progress") {
      res.status(400).json({
        message: "This investigation has ended"
      });
      return;
    }

    // Retrieve case
    const caseData = await CaseModel.findById(
      game.caseId
    );

    if (!caseData) {
      res.status(404).json({
        message: "Case not found"
      });
      return;
    }

    // Find the selected evidence
    const evidence = caseData.evidence.find(
      (item) => item.id === evidenceId
    );

    if (!evidence) {
      res.status(404).json({
        message: "Evidence not found"
      });
      return;
    }

    // Verify that the location has been explored
    if (
      !game.visitedLocationIds.includes(
        evidence.locationId
      )
    ) {
      res.status(403).json({
        message: "Explore the location first"
      });
      return;
    }

    // Add evidence to the player's inventory
    const updatedGame = await GameModel.findOneAndUpdate(
      {
        _id: game._id,
        status: "in_progress"
      },
      {
        $addToSet: {
          discoveredEvidenceIds: evidenceId
        }
      },
      { new: true }
    );

    if (!updatedGame) {
      res.status(409).json({
        message: "Investigation is no longer active"
      });
      return;
    }

    // Return public evidence information
    res.json({
      message: "Evidence collected successfully",

      evidence: {
        id: evidence.id,
        name: evidence.name,
        description: evidence.description,
        locationId: evidence.locationId
      },

      discoveredEvidenceIds:
        updatedGame.discoveredEvidenceIds
    });

  } catch (error) {
    console.error("Collect evidence error:", error);

    res.status(500).json({
      message: "Failed to collect evidence"
    });
  }
}

export async function getCollectedEvidence(
  req: Request,
  res: Response
) {
  try {
    const { gameId } = req.params;

    if (
      typeof gameId !== "string" ||
      !mongoose.isValidObjectId(gameId)
    ) {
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

    const caseData = await CaseModel.findById(
      game.caseId
    );

    if (!caseData) {
      res.status(404).json({
        message: "Case not found"
      });
      return;
    }

    const collectedEvidence = caseData.evidence
      .filter((item) =>
        game.discoveredEvidenceIds.includes(item.id)
      )
      .map((item) => ({
        id: item.id,
        name: item.name,
        description: item.description,
        locationId: item.locationId
      }));

    res.json({
      evidence: collectedEvidence,
      totalEvidence: caseData.evidence.length,
      collectedCount: collectedEvidence.length
    });

  } catch (error) {
    console.error("Get evidence error:", error);

    res.status(500).json({
      message: "Failed to retrieve evidence"
    });
  }
}
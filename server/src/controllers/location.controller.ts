import type { Request, Response } from "express";
import mongoose from "mongoose";

import GameModel from "../models/game.model";
import CaseModel from "../models/case.model";

export async function exploreLocation(
  req: Request,
  res: Response
) {
  try {
    const { gameId, locationId } = req.params;

    // Validate IDs
    if (
      typeof gameId !== "string" ||
      !mongoose.isValidObjectId(gameId) ||
      typeof locationId !== "string"
    ) {
      res.status(400).json({
        message: "Invalid game or location ID"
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

    // Find selected location
    const location = caseData.locations.find(
      (location) => location.id === locationId
    );

    if (!location) {
      res.status(404).json({
        message: "Location not found"
      });
      return;
    }

    // Find evidence available in this location
    const locationEvidence = caseData.evidence.filter(
      (evidence) => evidence.locationId === locationId
    );

    // Mark location as visited
    const updatedGame = await GameModel.findOneAndUpdate(
      {
        _id: game._id,
        status: "in_progress"
      },
      {
        $addToSet: {
          visitedLocationIds: locationId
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

    // Return public location information
    res.json({
      location: {
        id: location.id,
        name: location.name,
        description: location.description
      },

      evidence: locationEvidence.map((evidence) => ({
        id: evidence.id,

        name: evidence.name,

        collected:
          updatedGame.discoveredEvidenceIds.includes(
            evidence.id
          )
      })),

      visitedLocationIds: updatedGame.visitedLocationIds
    });

  } catch (error) {
    console.error("Explore location error:", error);

    res.status(500).json({
      message: "Failed to explore location"
    });
  }
}
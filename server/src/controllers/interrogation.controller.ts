import type { Request, Response } from "express";
import mongoose from "mongoose";

import GameModel from "../models/game.model";
import CaseModel from "../models/case.model";
import InterrogationModel from "../models/interrogation.model";

import { generateSuspectResponse } from "../services/ai.service";

export async function interrogate(req: Request, res: Response) {
  try {
    const { gameId, suspectId } = req.params;
    const { question, evidenceId } = req.body;

    // Validate game ID
    if (typeof gameId !== "string" || !mongoose.isValidObjectId(gameId)) {
      res.status(400).json({
        message: "Invalid game ID"
      });
      return;
    }

    // Validate suspect ID
    if (typeof suspectId !== "string") {
      res.status(400).json({
        message: "Invalid suspect ID"
      });
      return;
    }

    // Validate question
    if (typeof question !== "string" || !question.trim() || question.length > 1000) {
      res.status(400).json({
        message: "Question must contain 1-1000 characters"
      });
      return;
    }

    if (evidenceId !== undefined && (typeof evidenceId !== "string" || evidenceId.trim().length === 0)) {
      res.status(400).json({
        message: "Invalid evidence ID"
      });
      return;
    }

    // Retrieve the game
    const game = await GameModel.findById(gameId);

    if (!game) {
      res.status(404).json({
        message: "Game not found"
      });
      return;
    }

    // Prevent interrogation after game completion
    if (game.status !== "in_progress") {
      res.status(400).json({
        message: "This investigation has ended"
      });
      return;
    }

    // Retrieve the case
    const caseData = await CaseModel.findById(game.caseId);

    if (!caseData) {
      res.status(404).json({
        message: "Case not found"
      });
      return;
    }

    // Find the selected suspect
    const suspect = caseData.suspects.find((suspect) => suspect.id === suspectId);

    if (!suspect) {
      res.status(404).json({
        message: "Suspect not found"
      });
      return;
    }

    let detectiveMessage = question.trim();

    if (evidenceId !== undefined) {
      const evidence = caseData.evidence.find((item) => item.id === evidenceId);

      if (!evidence) {
        res.status(404).json({
          message: "Evidence not found"
        });
        return;
      }

      if (!game.discoveredEvidenceIds.includes(evidenceId)) {
        res.status(403).json({
          message: "You must collect this evidence first"
        });
        return;
      }

      detectiveMessage = [
        `I am presenting the following evidence: ${evidence.name}.`,
        `Evidence details: ${evidence.description}`,
        question.trim()
      ].join("\n");
    }

    // Retrieve or create interrogation
    const interrogation = await InterrogationModel.findOneAndUpdate(
      { gameId: game._id, suspectId },
      {
        $setOnInsert: {
          gameId: game._id,
          suspectId
        }
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      }
    );

    const questionTime = new Date();

    // Generate the AI response
    const aiResponse = await generateSuspectResponse(
      suspect,
      detectiveMessage,
      interrogation.messages,
      interrogation.stressLevel,
      interrogation.trustLevel
    );

    const answer = aiResponse.answer;

    const newStressLevel = Math.max(0, Math.min(100, interrogation.stressLevel + aiResponse.stressChange));

    const newTrustLevel = Math.max(0, Math.min(100, interrogation.trustLevel + aiResponse.trustChange));

    // Save messages and emotional state
    const updatedInterrogation = await InterrogationModel.findByIdAndUpdate(
      interrogation._id,
      {
        $set: {
          stressLevel: newStressLevel,
          trustLevel: newTrustLevel
        },
        $push: {
          messages: {
            $each: [
              {
                role: "detective",
                content: detectiveMessage,
                timestamp: questionTime
              },
              {
                role: "suspect",
                content: answer,
                timestamp: new Date()
              }
            ]
          }
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedInterrogation) {
      throw new Error("Failed to update interrogation");
    }

    // Update the game's questioned suspects
    await GameModel.updateOne(
      { _id: game._id },
      {
        $addToSet: {
          interrogatedSuspectIds: suspectId
        }
      }
    );

    res.json({
      suspectId,
      answer,
      messages: updatedInterrogation.messages,
      stressLevel: updatedInterrogation.stressLevel,
      trustLevel: updatedInterrogation.trustLevel
    });
  } catch (error) {
    console.error("Interrogation error:", error);

    res.status(500).json({
      message: "Failed to interrogate suspect"
    });
  }
}

export async function getInterrogation(req: Request, res: Response) {
  try {
    const { gameId, suspectId } = req.params;

    if (typeof gameId !== "string" || !mongoose.isValidObjectId(gameId) || typeof suspectId !== "string") {
      res.status(400).json({
        message: "Invalid game or suspect ID"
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

    const suspect = caseData?.suspects.find((suspect) => suspect.id === suspectId);

    if (!suspect) {
      res.status(404).json({
        message: "Suspect not found"
      });
      return;
    }

    const interrogation = await InterrogationModel.findOne({
      gameId,
      suspectId
    });

    res.json({
      suspectId,
      messages: interrogation?.messages ?? [],
      stressLevel: interrogation?.stressLevel ?? 20,
      trustLevel: interrogation?.trustLevel ?? 50
    });
  } catch (error) {
    console.error("Get interrogation error:", error);

    res.status(500).json({
      message: "Failed to retrieve interrogation"
    });
  }
}

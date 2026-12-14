import type { Request, Response } from "express";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

import GameModel from "../models/game.model";

export async function getNotes(req: Request, res: Response) {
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

    res.json({
      notes: game.notes
    });
  } catch (error) {
    console.error("Get notes error:", error);

    res.status(500).json({
      message: "Failed to retrieve notes"
    });
  }
}

export async function updateNote(req: Request, res: Response) {
  try {
    const { gameId, noteId } = req.params;
    const { content } = req.body;

    if (typeof gameId !== "string" || !mongoose.isValidObjectId(gameId) || typeof noteId !== "string") {
      res.status(400).json({
        message: "Invalid game or note ID"
      });
      return;
    }

    if (typeof content !== "string" || !content.trim() || content.trim().length > 2000) {
      res.status(400).json({
        message: "Note must contain 1-2000 characters"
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

    if (game.status !== "in_progress") {
      res.status(400).json({
        message: "This investigation has ended"
      });
      return;
    }

    const updatedGame = await GameModel.findOneAndUpdate(
      {
        _id: game._id,
        status: "in_progress",
        "notes.id": noteId
      },
      {
        $set: {
          "notes.$.content": content.trim(),
          "notes.$.updatedAt": new Date()
        }
      },
      { new: true, runValidators: true }
    );

    if (!updatedGame) {
      res.status(404).json({
        message: "Note not found or investigation is no longer active"
      });
      return;
    }

    res.json({
      message: "Note updated successfully",
      notes: updatedGame.notes
    });
  } catch (error) {
    console.error("Update note error:", error);

    res.status(500).json({
      message: "Failed to update note"
    });
  }
}

export async function deleteNote(req: Request, res: Response) {
  try {
    const { gameId, noteId } = req.params;

    if (typeof gameId !== "string" || !mongoose.isValidObjectId(gameId) || typeof noteId !== "string") {
      res.status(400).json({
        message: "Invalid game or note ID"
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

    if (game.status !== "in_progress") {
      res.status(400).json({
        message: "This investigation has ended"
      });
      return;
    }

    const updatedGame = await GameModel.findOneAndUpdate(
      {
        _id: game._id,
        status: "in_progress",
        "notes.id": noteId
      },
      {
        $pull: {
          notes: { id: noteId }
        }
      },
      { new: true }
    );

    if (!updatedGame) {
      res.status(404).json({
        message: "Note not found or investigation is no longer active"
      });
      return;
    }

    res.json({
      message: "Note deleted successfully",
      notes: updatedGame.notes
    });
  } catch (error) {
    console.error("Delete note error:", error);

    res.status(500).json({
      message: "Failed to delete note"
    });
  }
}

export async function createNote(req: Request, res: Response) {
  try {
    const { gameId } = req.params;
    const { content } = req.body;

    if (typeof gameId !== "string" || !mongoose.isValidObjectId(gameId)) {
      res.status(400).json({
        message: "Invalid game ID"
      });
      return;
    }

    if (typeof content !== "string" || !content.trim() || content.trim().length > 2000) {
      res.status(400).json({
        message: "Note must contain 1-2000 characters"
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

    if (game.status !== "in_progress") {
      res.status(400).json({
        message: "This investigation has ended"
      });
      return;
    }

    const note = {
      id: randomUUID(),
      content: content.trim(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const updatedGame = await GameModel.findOneAndUpdate(
      { _id: game._id, status: "in_progress" },
      {
        $push: {
          notes: note
        }
      },
      { new: true, runValidators: true }
    );

    if (!updatedGame) {
      res.status(409).json({
        message: "Investigation is no longer active"
      });
      return;
    }

    res.status(201).json({
      message: "Note created successfully",
      note,
      notes: updatedGame.notes
    });
  } catch (error) {
    console.error("Create note error:", error);

    res.status(500).json({
      message: "Failed to create note"
    });
  }
}

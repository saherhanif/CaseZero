import mongoose, { Schema } from "mongoose";
import type { Game } from "../types/game.types";

const noteSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const accusationSchema = new Schema(
  {
    suspectId: {
      type: String,
      required: true
    },
    motive: {
      type: String,
      required: true
    },
    evidenceIds: {
      type: [String],
      default: []
    },
    isCorrect: {
      type: Boolean,
      required: true
    },
    motiveCorrect: {
      type: Boolean
    }
  },

  { _id: false }
);

const gameSchema = new Schema<Game>(
  {
    caseId: {
      type: Schema.Types.ObjectId,
      ref: "Case",
      required: true
    },

    status: {
      type: String,
      enum: ["in_progress", "solved", "failed"],
      default: "in_progress"
    },

    discoveredEvidenceIds: {
      type: [String],
      default: []
    },

    interrogatedSuspectIds: {
      type: [String],
      default: []
    },

    visitedLocationIds: {
      type: [String],
      default: []
    },

    hintsRemaining: {
      type: Number,
      default: 3
    },

    notes: {
      type: [noteSchema],
      default: []
    },

    accusation: {
      type: accusationSchema
    },

    score: {
      type: Number,
      default: 0
    },

    startedAt: {
      type: Date,
      default: Date.now
    },

    completedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<Game>("Game", gameSchema);

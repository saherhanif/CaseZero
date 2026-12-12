import mongoose, { Schema } from "mongoose";
import type { Game } from "../types/game.types";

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
      type: [String],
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

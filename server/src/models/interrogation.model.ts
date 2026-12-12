import mongoose, { Schema } from "mongoose";

import type { Interrogation } from "../types/interrogation.types";

const messageSchema = new Schema(
  {
    role: {
      type: String,
      enum: ["detective", "suspect"],
      required: true
    },

    content: {
      type: String,
      required: true
    },

    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const interrogationSchema = new Schema<Interrogation>(
  {
    gameId: {
      type: Schema.Types.ObjectId,
      ref: "Game",
      required: true
    },

    suspectId: {
      type: String,
      required: true
    },

    messages: {
      type: [messageSchema],
      default: []
    },

    stressLevel: {
      type: Number,
      default: 20,
      min: 0,
      max: 100
    },

    trustLevel: {
      type: Number,
      default: 50,
      min: 0,
      max: 100
    }
  },
  {
    timestamps: true
  }
);

interrogationSchema.index({ gameId: 1, suspectId: 1 }, { unique: true });

export default mongoose.model<Interrogation>("Interrogation", interrogationSchema);

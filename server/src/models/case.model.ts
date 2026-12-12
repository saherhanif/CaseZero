import mongoose, { Schema } from "mongoose";
import type { Case } from "../types/case.types";

const victimSchema = new Schema(
  {
    name: { type: String, required: true },
    age: { type: Number, required: true },
    occupation: { type: String, required: true },
    description: { type: String, required: true }
  },
  { _id: false }
);

const suspectSchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    age: { type: Number, required: true },
    occupation: { type: String, required: true },
    relationship: { type: String, required: true },
    description: { type: String, required: true },
    personality: { type: String, required: true },
    alibi: { type: String, required: true },
    secret: { type: String, required: true },
    knowledge: { type: [String], required: true }
  },
  { _id: false }
);

const evidenceSchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    locationId: { type: String, required: true },
    significance: { type: String, required: true }
  },
  { _id: false }
);

const locationSchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, required: true }
  },
  { _id: false }
);

const solutionSchema = new Schema(
  {
    culpritId: { type: String, required: true },
    motive: { type: String, required: true },
    explanation: { type: String, required: true },
    requiredEvidenceIds: {
      type: [String],
      required: true
    }
  },
  { _id: false }
);

const caseSchema = new Schema<Case>(
  {
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      required: true
    },
    victim: {
      type: victimSchema,
      required: true
    },
    suspects: {
      type: [suspectSchema],
      required: true
    },
    evidence: {
      type: [evidenceSchema],
      required: true
    },
    locations: {
      type: [locationSchema],
      required: true
    },
    solution: {
      type: solutionSchema,
      required: true,
      select: false
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<Case>("Case", caseSchema);

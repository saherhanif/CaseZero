import mongoose, { Schema } from "mongoose";
import type { StoredCase, CaseLibraryMetadata } from "../types/case.types";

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

const caseLibrarySchema = new Schema<CaseLibraryMetadata>(
  {
    source: {
      type: String,
      enum: ["handcrafted", "planned", "direct"],
      required: true
    },

    fingerprint: {
      type: String,
      match: /^[a-f0-9]{64}$/
    },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      required: true,
      default: "pending"
    },
    generationModel: {
      type: String
    },
    qualityScore: {
      type: Number,
      min: 0,
      max: 100,
      validate: Number.isInteger
    },
    approvedAt: {
      type: Date
    },
    timesPlayed: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isInteger
    },
    isAvailable: {
      type: Boolean,
      default: false
    }
  },
  { _id: false }
);

const caseSchema = new Schema<StoredCase>(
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
    },
    library: {
      type: caseLibrarySchema,
      default: undefined
    }
  },
  {
    timestamps: true
  }
);

caseSchema.index({
  difficulty: 1,
  "library.approvalStatus": 1,
  "library.isAvailable": 1
});

caseSchema.index(
  { "library.fingerprint": 1 },
  {
    unique: true,
    partialFilterExpression: {
      "library.fingerprint": { $type: "string" }
    }
  }
);

export default mongoose.model<StoredCase>("Case", caseSchema);

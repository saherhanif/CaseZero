import type { Case, Difficulty, ApprovedCaseOptions } from "../types/case.types";
import type { Types } from "mongoose";
import type { CasePipelineResult } from "../types/casePipeline.types";

import CaseModel from "../models/case.model";

import { validateGeneratedCase } from "./caseValidation.service";
import { generateCaseFingerprint } from "./caseFingerprint.service";

export async function registerApprovedCase(caseData: Case, options: ApprovedCaseOptions) {
  const { source, generationModel, qualityScore, approvedAt = new Date() } = options;

  if (source !== "handcrafted" && source !== "planned" && source !== "direct") {
    throw new Error("Invalid case source");
  }

  if (qualityScore !== undefined && (!Number.isInteger(qualityScore) || qualityScore < 0 || qualityScore > 100)) {
    throw new Error("Invalid case quality score");
  }

  if (source !== "handcrafted" && qualityScore === undefined) {
    throw new Error("AI-generated cases must have a quality score");
  }

  if (!(approvedAt instanceof Date) || Number.isNaN(approvedAt.getTime())) {
    throw new Error("Invalid case approval date");
  }

  // Validate the mystery before storing it
  await validateGeneratedCase(caseData, caseData.difficulty);

  const fingerprint = generateCaseFingerprint(caseData);

  const existingCase = await CaseModel.findOne({
    "library.fingerprint": fingerprint
  }).select("+solution");

  if (existingCase) {
    return existingCase;
  }

  // Store the approved case
  try {
    const storedCase = await CaseModel.create({
      title: caseData.title,
      description: caseData.description,
      difficulty: caseData.difficulty,
      victim: caseData.victim,
      suspects: caseData.suspects,
      locations: caseData.locations,
      evidence: caseData.evidence,
      solution: caseData.solution,
      library: {
        source,
        fingerprint,
        generationModel,
        approvalStatus: "approved",
        qualityScore,
        approvedAt,
        timesPlayed: 0,
        isAvailable: true
      }
    });

    return storedCase;
  } catch (error) {
    // Handle simultaneous registration of the same case
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      const duplicateCase = await CaseModel.findOne({
        "library.fingerprint": fingerprint
      }).select("+solution");

      if (duplicateCase) {
        return duplicateCase;
      }
    }

    throw error;
  }
}

export async function registerPipelineCase(result: CasePipelineResult, generationModel?: string) {
  if (!result.review.isValid || result.review.issues.length > 0) {
    throw new Error("Cannot register a case rejected by the reviewer");
  }

  if (result.detectiveResult.suspectId !== result.caseData.solution.culpritId) {
    throw new Error("Cannot register a case that failed detective verification");
  }

  return registerApprovedCase(result.caseData, {
    source: result.generationMode,
    generationModel,
    qualityScore: result.review.qualityScore
  });
}

export async function selectAvailableCase(difficulty: Difficulty) {
  const filter = {
    difficulty,
    "library.approvalStatus": "approved",
    "library.isAvailable": true
  } as const;

  const selectedCases = await CaseModel.aggregate<{ _id: Types.ObjectId }>([
    {
      $match: filter
    },
    {
      $sample: {
        size: 1
      }
    },
    {
      $project: {
        _id: 1
      }
    }
  ]);

  if (selectedCases.length === 0) {
    return null;
  }

  return CaseModel.findOne({
    _id: selectedCases[0]._id,
    ...filter
  });
}

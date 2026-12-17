import CaseModel from "../models/case.model";

import type { Case, Difficulty } from "../types/case.types";

import { difficultyConfig } from "../data/difficulty.config";

export async function validateGeneratedCase(caseData: Case, difficulty: Difficulty): Promise<void> {
  const config = difficultyConfig[difficulty];

  // Validate the document against our existing Mongoose schema
  const caseDocument = new CaseModel(caseData);

  await caseDocument.validate();

  // Validate difficulty
  if (caseData.difficulty !== difficulty) {
    throw new Error("Generated case has incorrect difficulty");
  }

  // Validate suspect count
  if (caseData.suspects.length !== config.suspects) {
    throw new Error("Generated case has incorrect number of suspects");
  }

  // Validate evidence count
  if (caseData.evidence.length !== config.evidence) {
    throw new Error("Generated case has incorrect number of evidence items");
  }

  // Validate location count
  if (caseData.locations.length !== config.locations) {
    throw new Error("Generated case has incorrect number of locations");
  }

  const suspectIds = caseData.suspects.map((suspect) => suspect.id);
  const evidenceIds = caseData.evidence.map((evidence) => evidence.id);
  const locationIds = caseData.locations.map((location) => location.id);

  // Validate unique and correctly formatted IDs
  validateIds(suspectIds, "s");
  validateIds(evidenceIds, "e");
  validateIds(locationIds, "l");

  // Validate unique suspect names
  const suspectNames = caseData.suspects.map((suspect) => suspect.name.trim().toLowerCase());

  if (new Set(suspectNames).size !== suspectNames.length) {
    throw new Error("Generated case contains duplicate suspect names");
  }

  // Validate unique location names
  const locationNames = caseData.locations.map((location) => location.name.trim().toLowerCase());

  if (new Set(locationNames).size !== locationNames.length) {
    throw new Error("Generated case contains duplicate location names");
  }

  // Validate actual culprit
  if (!suspectIds.includes(caseData.solution.culpritId)) {
    throw new Error("Case solution references an invalid culprit");
  }

  // Validate evidence locations
  for (const evidence of caseData.evidence) {
    if (!locationIds.includes(evidence.locationId)) {
      throw new Error(`Evidence ${evidence.id} references an invalid location`);
    }
  }

  // Validate required evidence count
  const requiredEvidenceIds = caseData.solution.requiredEvidenceIds;

  if (requiredEvidenceIds.length !== config.requiredEvidence) {
    throw new Error("Incorrect number of required evidence items");
  }

  // Prevent duplicate required evidence
  if (new Set(requiredEvidenceIds).size !== requiredEvidenceIds.length) {
    throw new Error("Solution contains duplicate required evidence");
  }

  // Verify that required evidence actually exists
  for (const evidenceId of requiredEvidenceIds) {
    if (!evidenceIds.includes(evidenceId)) {
      throw new Error(`Solution references nonexistent evidence: ${evidenceId}`);
    }
  }
}

function validateIds(ids: string[], prefix: string): void {
  const expectedIds = ids.map((_, index) => `${prefix}${index + 1}`);

  if (new Set(ids).size !== ids.length) {
    throw new Error(`Duplicate IDs found for prefix ${prefix}`);
  }

  if (!expectedIds.every((id) => ids.includes(id))) {
    throw new Error(`Invalid ID format for prefix ${prefix}`);
  }
}

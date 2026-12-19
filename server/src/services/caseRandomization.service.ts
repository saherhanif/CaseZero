import { randomInt } from "node:crypto";

import type { Difficulty } from "../types/case.types";

import { difficultyConfig } from "../data/difficulty.config";

export function generateCaseConstraints(difficulty: Difficulty) {
  const config = difficultyConfig[difficulty];

  const culpritId = `s${randomInt(1, config.suspects + 1)}`;

  const availableEvidenceIds = Array.from({ length: config.evidence }, (_, index) => `e${index + 1}`);

  const requiredEvidenceIds: string[] = [];

  while (requiredEvidenceIds.length < config.requiredEvidence) {
    const index = randomInt(availableEvidenceIds.length);

    const [selectedEvidenceId] = availableEvidenceIds.splice(index, 1);

    requiredEvidenceIds.push(selectedEvidenceId);
  }

  return {
    culpritId,
    requiredEvidenceIds
  };
}

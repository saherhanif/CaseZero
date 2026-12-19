import type { Difficulty } from "../types/case.types";

import { difficultyConfig } from "./difficulty.config";

import { generateCaseConstraints } from "../services/caseRandomization.service";

const difficulties: Difficulty[] = ["easy", "medium", "hard"];

for (const difficulty of difficulties) {
  const config = difficultyConfig[difficulty];

  console.log(`\n${difficulty.toUpperCase()} DIFFICULTY`);
  console.log("------------------------------");

  for (let i = 0; i < 10; i++) {
    const result = generateCaseConstraints(difficulty);

    const validSuspectIds = Array.from({ length: config.suspects }, (_, index) => `s${index + 1}`);

    const validEvidenceIds = Array.from({ length: config.evidence }, (_, index) => `e${index + 1}`);

    if (!validSuspectIds.includes(result.culpritId)) {
      throw new Error("Invalid randomized culprit ID");
    }

    if (
      result.requiredEvidenceIds.length !== config.requiredEvidence ||
      new Set(result.requiredEvidenceIds).size !== config.requiredEvidence ||
      !result.requiredEvidenceIds.every((id) => validEvidenceIds.includes(id))
    ) {
      throw new Error("Invalid randomized evidence IDs");
    }

    console.log(`Test ${i + 1}: Culprit ${result.culpritId} | Evidence: ${result.requiredEvidenceIds.join(", ")}`);
  }
}

console.log("\nAll randomization tests passed!");

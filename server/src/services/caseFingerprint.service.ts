import { createHash } from "node:crypto";

import type { Case } from "../types/case.types";

function normalizeValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(normalizeValue);
  }

  if (value !== null && typeof value === "object") {
    const object = value as Record<string, unknown>;

    return Object.fromEntries(
      Object.keys(object)
        .sort()
        .map((key) => [key, normalizeValue(object[key])])
    );
  }

  return value;
}

export function generateCaseFingerprint(caseData: Case): string {
  const content: Case = {
    title: caseData.title,
    description: caseData.description,
    difficulty: caseData.difficulty,
    victim: caseData.victim,
    suspects: caseData.suspects,
    locations: caseData.locations,
    evidence: caseData.evidence,
    solution: caseData.solution
  };

  const normalizedContent = normalizeValue(content);

  return createHash("sha256").update(JSON.stringify(normalizedContent)).digest("hex");
}

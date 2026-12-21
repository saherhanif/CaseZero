export const caseReviewCheckNames = [
  "culpritKnowledge",
  "timelineConsistency",
  "evidenceConsistency",
  "alibiConsistency",
  "solutionSupport",
  "privateInformationSafety",
  "requiredEvidenceSufficiency",
  "difficultyAccuracy",
  "uniqueCulprit",
  "victimDeceased"
] as const;

export type CaseReviewCheckName = (typeof caseReviewCheckNames)[number];

export interface CaseReviewCheck {
  passed: boolean;
  reasoning: string;
}

export type CaseReviewChecks = Record<CaseReviewCheckName, CaseReviewCheck>;

export interface CaseReview {
  isValid: boolean;
  qualityScore: number;
  issues: string[];
  checks: CaseReviewChecks;
}

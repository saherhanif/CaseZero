import type { Case, Difficulty } from "./case.types";
import type { CaseReview } from "./caseReview.types";
import type { DetectiveResult } from "./caseDetective.types";

export type CaseGenerationMode = "planned" | "direct";

export interface CasePipelineOptions {
  mode?: CaseGenerationMode;
  maxRepairAttempts?: number;
}

export interface CasePipelineResult {
  caseData: Case;
  review: CaseReview;
  detectiveResult: DetectiveResult;
  generationMode: CaseGenerationMode;
  repairAttempts: number;
}

export interface CasePipelineDependencies {
  generateCase: (difficulty: Difficulty) => Promise<Case>;
  generateCaseDirect: (difficulty: Difficulty) => Promise<Case>;
  reviewCase: (caseData: Case) => Promise<CaseReview>;
  solveCase: (caseData: Case) => Promise<DetectiveResult>;
  repairCase: (caseData: Case, issues: string[], detectiveResult?: DetectiveResult) => Promise<Case>;
}

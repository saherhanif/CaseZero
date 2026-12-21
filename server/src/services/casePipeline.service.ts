import type { Case, Difficulty } from "../types/case.types";
import type { DetectiveResult } from "../types/caseDetective.types";

import type { CasePipelineOptions, CasePipelineResult, CasePipelineDependencies } from "../types/casePipeline.types";
import type { CaseReview } from "../types/caseReview.types";

import { generateCase } from "./caseGeneration.service";
import { generateCaseDirect } from "./caseDirectGeneration.service";
import { reviewCase } from "./caseReview.service";
import { solveCase } from "./caseDetective.service";
import { repairCase } from "./caseRepair.service";

export class CasePipelineApprovalError extends Error {
  constructor(
    public readonly caseData: Case,
    public readonly review: CaseReview,
    public readonly issues: string[],
    public readonly repairAttempts: number,
    public readonly detectiveResult?: DetectiveResult
  ) {
    super(`Failed to approve case after ${repairAttempts} repair attempt(s)`);

    this.name = "CasePipelineApprovalError";
  }
}

const defaultDependencies: CasePipelineDependencies = {
  generateCase,
  generateCaseDirect,
  reviewCase,
  solveCase,
  repairCase
};

export async function generateApprovedCase(
  difficulty: Difficulty,
  options: CasePipelineOptions = {},
  dependencies: CasePipelineDependencies = defaultDependencies
): Promise<CasePipelineResult> {
  const mode = options.mode ?? "planned";
  const maxRepairAttempts = options.maxRepairAttempts ?? 1;

  if (mode !== "planned" && mode !== "direct") {
    throw new Error("Invalid case generation mode");
  }

  if (!Number.isInteger(maxRepairAttempts) || maxRepairAttempts < 0 || maxRepairAttempts > 2) {
    throw new Error("Maximum repair attempts must be between 0 and 2");
  }

  // Generate and structurally validate the initial case
  let caseData = mode === "direct" ? await dependencies.generateCaseDirect(difficulty) : await dependencies.generateCase(difficulty);

  // Assess the original case and any repaired versions
  for (let repairAttempts = 0; repairAttempts <= maxRepairAttempts; repairAttempts++) {
    const review = await dependencies.reviewCase(caseData);

    let detectiveResult: DetectiveResult | undefined;

    const issues = [...review.issues];

    // Only call the detective if the reviewer approves
    if (review.isValid) {
      detectiveResult = await dependencies.solveCase(caseData);

      if (detectiveResult.suspectId === caseData.solution.culpritId) {
        return {
          caseData,
          review,
          detectiveResult,
          generationMode: mode,
          repairAttempts
        };
      }

      issues.push(
        detectiveResult.suspectId === null
          ? "The independent detective could not logically solve the mystery."
          : "The independent detective identified the wrong culprit."
      );
    }

    // Prevent unlimited repair attempts
    if (repairAttempts === maxRepairAttempts) {
      throw new CasePipelineApprovalError(caseData, review, issues, repairAttempts, detectiveResult);
    }

    // Repair the rejected case
    caseData = await dependencies.repairCase(caseData, issues, detectiveResult);
  }

  throw new Error("Case generation pipeline failed");
}

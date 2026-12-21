import dotenv from "dotenv";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import type { Case, Difficulty } from "../types/case.types";
import type { CasePipelineDependencies } from "../types/casePipeline.types";

import { generateApprovedCase, CasePipelineApprovalError } from "../services/casePipeline.service";
import { validateGeneratedCase } from "../services/caseValidation.service";
import { reviewCase } from "../services/caseReview.service";
import { solveCase } from "../services/caseDetective.service";
import { repairCase } from "../services/caseRepair.service";
import { printAIUsageSummary } from "../services/aiUsage.service";

dotenv.config();

function saveTestCase(caseData: Case, status: "approved" | "rejected") {
  const directory = "src/data/generated";

  mkdirSync(directory, { recursive: true });

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");

  const filename = `${status}-${caseData.difficulty}-${timestamp}.case.json`;

  const filePath = join(directory, filename);

  writeFileSync(filePath, JSON.stringify(caseData, null, 2), "utf-8");

  console.log("\nCase saved to:", filePath);

  return filePath;
}

async function testCasePipelineLive() {
  try {
    const useGeneration = process.argv.includes("--generate");

    const generationMode = process.argv.includes("--direct") ? "direct" : "planned";

    const difficulty: Difficulty = "medium";

    let dependencies: CasePipelineDependencies | undefined;

    // Use a saved fixture unless live generation is requested
    if (!useGeneration) {
      const fixture: Case = JSON.parse(readFileSync("src/data/fixtures/lastInventory.case.json", "utf-8"));

      await validateGeneratedCase(fixture, difficulty);

      dependencies = {
        generateCase: async () => fixture,
        generateCaseDirect: async () => fixture,
        reviewCase,
        solveCase,
        repairCase
      };
    }

    console.log("\nLIVE CASE PIPELINE TEST");
    console.log("------------------------------");
    console.log("Difficulty:", difficulty);
    console.log("Generation source:", useGeneration ? "Live AI generation" : "Saved fixture");
    console.log("Generation mode:", generationMode);
    console.log("Maximum repair attempts: 0");

    const startTime = Date.now();

    const result = await generateApprovedCase(
      difficulty,
      {
        mode: generationMode,
        maxRepairAttempts: 0
      },
      dependencies
    );

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log("\nPIPELINE RESULT");
    console.log("------------------------------");
    console.log("Title:", result.caseData.title);
    console.log("Difficulty:", result.caseData.difficulty);
    console.log("Quality score:", result.review.qualityScore);
    console.log("Actual culprit:", result.caseData.solution.culpritId);
    console.log("Identified culprit:", result.detectiveResult.suspectId);
    console.log("Repair attempts:", result.repairAttempts);
    console.log(`Processing time: ${duration} seconds`);
    console.log("Final status: APPROVED");

    saveTestCase(result.caseData, "approved");

    console.log("\nLive case pipeline test passed!");
  } catch (error) {
    if (error instanceof CasePipelineApprovalError) {
      console.log("\nPIPELINE RESULT");
      console.log("------------------------------");
      console.log("Title:", error.caseData.title);
      console.log("Difficulty:", error.caseData.difficulty);
      console.log("Quality score:", error.review.qualityScore);
      console.log("Actual culprit:", error.caseData.solution.culpritId);
      console.log("Identified culprit:", error.detectiveResult?.suspectId ?? "Unavailable");
      console.log("Repair attempts:", error.repairAttempts);
      console.log("Final status: REJECTED");

      console.log("\nQUALITY CHECKS");
      console.log("------------------------------");

      Object.entries(error.review.checks).forEach(([name, check]) => {
        console.log(`\n${name}: ${check.passed ? "PASSED" : "FAILED"}`);
        console.log("Reasoning:", check.reasoning);
      });

      console.log("\nIDENTIFIED ISSUES");
      console.log("------------------------------");

      error.issues.forEach((issue, index) => {
        console.log(`${index + 1}. ${issue}`);
      });

      const filePath = saveTestCase(error.caseData, "rejected");

      writeFileSync(
        filePath.replace(".case.json", ".review.json"),
        JSON.stringify(
          {
            review: error.review,
            issues: error.issues,
            detectiveResult: error.detectiveResult ?? null,
            repairAttempts: error.repairAttempts
          },
          null,
          2
        ),
        "utf-8"
      );
    } else {
      console.error("Live case pipeline test failed:", error);
    }

    process.exitCode = 1;
  } finally {
    printAIUsageSummary();
  }
}

testCasePipelineLive();

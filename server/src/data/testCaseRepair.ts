import dotenv from "dotenv";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

import type { Case } from "../types/case.types";
import type { DetectiveResult } from "../types/caseDetective.types";

import { repairCase } from "../services/caseRepair.service";
import { validateGeneratedCase } from "../services/caseValidation.service";
import { reviewCase } from "../services/caseReview.service";
import { solveCase } from "../services/caseDetective.service";
import { printAIUsageSummary } from "../services/aiUsage.service";

dotenv.config();

async function testCaseRepair() {
  try {
    const customCasePath = process.argv[2];

    const casePath = customCasePath ?? "src/data/fixtures/maplewood.case.json";

    const originalCase: Case = JSON.parse(readFileSync(casePath, "utf-8"));

    await validateGeneratedCase(originalCase, originalCase.difficulty);

    let issues = [
      "Daniel's public description reveals his private embezzlement secret.",
      "Daniel's claimed alibi reveals that no staff meeting actually occurred.",
      "The solution references a coffee cup receipt that does not exist in the evidence.",
      "Linda's public description reveals her private gambling debts.",
      "The vending machine receipt does not clearly establish Daniel's identity or presence.",
      "The solution overstates what fingerprints establish about the timing of the incident."
    ];

    let previousDetectiveResult: DetectiveResult | undefined;

    // Load the actual review feedback for a saved rejected case
    if (customCasePath) {
      const reviewPath = process.argv[3] ?? casePath.replace(/\.case\.json$/, ".review.json");

      const feedback = JSON.parse(readFileSync(reviewPath, "utf-8"));

      if (!Array.isArray(feedback.issues) || !feedback.issues.every((issue: unknown) => typeof issue === "string" && issue.trim().length > 0)) {
        throw new Error("Invalid case repair feedback");
      }

      issues = feedback.issues;
      previousDetectiveResult = feedback.detectiveResult ?? undefined;
    }

    console.log("\nORIGINAL CASE");
    console.log("------------------------------");
    console.log("Title:", originalCase.title);
    console.log("Difficulty:", originalCase.difficulty);
    console.log("Culprit:", originalCase.solution.culpritId);
    console.log("Required evidence:", originalCase.solution.requiredEvidenceIds.join(", "));

    console.log("\nREPAIR ISSUES");
    console.log("------------------------------");

    issues.forEach((issue, index) => {
      console.log(`${index + 1}. ${issue}`);
    });

    console.log("\nREPAIRING CASE...");
    console.log("------------------------------");

    const startTime = Date.now();

    const repairedCase = await repairCase(originalCase, issues, previousDetectiveResult);

    const repairDuration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log("\nCASE REPAIRED AND STRUCTURALLY VALIDATED");
    console.log("------------------------------");
    console.log(`Repair time: ${repairDuration} seconds`);
    console.log("Title:", repairedCase.title);
    console.log("Culprit:", repairedCase.solution.culpritId);

    // Save the repaired case before further AI requests
    const directory = "src/data/generated";

    mkdirSync(directory, { recursive: true });

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");

    const filePath = join(directory, `repaired-${repairedCase.difficulty}-${timestamp}.case.json`);

    writeFileSync(filePath, JSON.stringify(repairedCase, null, 2), "utf-8");

    console.log("Case saved to:", filePath);

    // Review the repaired case
    console.log("\nREVIEWING REPAIRED CASE...");

    const review = await reviewCase(repairedCase);

    console.log("\nQUALITY CHECKS");
    console.log("------------------------------");

    Object.entries(review.checks).forEach(([name, check]) => {
      console.log(`${name}: ${check.passed ? "PASSED" : "FAILED"}`);
      console.log("Reasoning:", check.reasoning);
    });

    let detectiveResult: DetectiveResult | null = null;

    const finalIssues = [...review.issues];

    // Only run detective verification after reviewer approval
    if (review.isValid) {
      console.log("\nRUNNING INDEPENDENT DETECTIVE...");

      detectiveResult = await solveCase(repairedCase);

      if (detectiveResult.suspectId !== repairedCase.solution.culpritId) {
        finalIssues.push("The independent detective failed to identify the correct culprit.");
      }
    }

    const approved = review.isValid && finalIssues.length === 0 && detectiveResult?.suspectId === repairedCase.solution.culpritId;

    writeFileSync(
      filePath.replace(".case.json", ".review.json"),
      JSON.stringify(
        {
          review,
          issues: finalIssues,
          detectiveResult,
          repairAttempts: 1
        },
        null,
        2
      ),
      "utf-8"
    );

    console.log("\nFINAL ASSESSMENT");
    console.log("------------------------------");
    console.log("Quality score:", review.qualityScore);
    console.log("Actual culprit:", repairedCase.solution.culpritId);
    console.log("Identified culprit:", detectiveResult?.suspectId ?? "Unavailable");
    console.log("Final status:", approved ? "APPROVED" : "REJECTED");

    if (finalIssues.length > 0) {
      console.log("\nREMAINING ISSUES");

      finalIssues.forEach((issue, index) => {
        console.log(`${index + 1}. ${issue}`);
      });
    }

    if (!approved) {
      process.exitCode = 1;
    }
  } catch (error) {
    console.error("Case repair test failed:", error);

    process.exitCode = 1;
  } finally {
    printAIUsageSummary();
  }
}

testCaseRepair();

import dotenv from "dotenv";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import type { Case } from "../types/case.types";

import { reviewCase } from "../services/caseReview.service";
import { validateGeneratedCase } from "../services/caseValidation.service";

dotenv.config();

async function testCaseReviewLive() {
  try {
    const positiveTest = process.argv.includes("--positive");

    const fixtureName = positiveTest ? "lastInventory.case.json" : "maplewood.case.json";

    const caseData: Case = JSON.parse(readFileSync(`src/data/fixtures/${fixtureName}`, "utf-8"));

    await validateGeneratedCase(caseData, caseData.difficulty);

    console.log("\nREVIEWING EXISTING CASE");
    console.log("------------------------------");
    console.log("Title:", caseData.title);
    console.log("Difficulty:", caseData.difficulty);

    const startTime = Date.now();

    const review = await reviewCase(caseData);

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log("\nQUALITY CHECKS");
    console.log("------------------------------");

    for (const [name, check] of Object.entries(review.checks)) {
      console.log(`${name}: ${check.passed ? "PASSED" : "FAILED"}`);
      console.log(`Reasoning: ${check.reasoning}\n`);
    }

    const passedChecks = Object.values(review.checks).filter((check) => check.passed).length;

    console.log("\nFINAL ASSESSMENT");
    console.log("------------------------------");
    console.log(`Review time: ${duration} seconds`);
    console.log(`Quality score: ${review.qualityScore}/100`);
    console.log(`Checks passed: ${passedChecks}/10`);
    console.log(`Status: ${review.isValid ? "APPROVED" : "REJECTED"}`);

    if (review.issues.length > 0) {
      console.log("\nIDENTIFIED ISSUES");

      review.issues.forEach((issue, index) => {
        console.log(`${index + 1}. ${issue}`);
      });
    }

    if (positiveTest) {
      console.log("\nEXPECTED SUCCESS TEST");
      console.log("------------------------------");

      assert.equal(review.isValid, true, "Reviewer rejected the intended valid case");

      assert.equal(review.issues.length, 0);

      console.log("Expected success test passed!");
    } else {
      console.log("\nEXPECTED FAILURE TESTS");
      console.log("------------------------------");

      assert.equal(review.isValid, false, "Reviewer incorrectly approved the case");

      assert.equal(review.checks.privateInformationSafety.passed, false, "Reviewer failed to detect exposed private information");

      assert.equal(review.checks.alibiConsistency.passed, false, "Reviewer failed to detect the incorrect alibi");

      assert.equal(review.checks.solutionSupport.passed, false, "Reviewer failed to detect unsupported solution conclusions");

      console.log("All expected failure tests passed!");
    }
  } catch (error) {
    console.error("Live case review test failed:", error);

    process.exitCode = 1;
  }
}

testCaseReviewLive();

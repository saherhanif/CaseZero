import dotenv from "dotenv";

import { generateCase } from "../services/caseGeneration.service";
import { reviewCase } from "../services/caseReview.service";
import { solveCase } from "../services/caseDetective.service";
import { generateCaseDirect } from "../services/caseDirectGeneration.service";
import { printAIUsageSummary } from "../services/aiUsage.service";

dotenv.config();

async function testCaseGeneration() {
  try {
    const difficulty = process.argv[2] || "medium";

    if (difficulty !== "easy" && difficulty !== "medium" && difficulty !== "hard") {
      throw new Error("Invalid difficulty");
    }

    console.log(`Generating a new ${difficulty} difficulty case...`);

    const startTime = Date.now();

    const useDirectGenerator = process.argv.includes("--direct");

    console.log(`Generation mode: ${useDirectGenerator ? "DIRECT" : "PLANNER + GENERATOR"}`);

    const generatedCase = useDirectGenerator ? await generateCaseDirect(difficulty) : await generateCase(difficulty);

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log("\nCase generated and validated successfully!");
    console.log(`Generation time: ${duration} seconds`);

    console.log("\nCASE SUMMARY");
    console.log("------------------------------");
    console.log("Title:", generatedCase.title);
    console.log("Difficulty:", generatedCase.difficulty);
    console.log("Victim:", generatedCase.victim.name);
    console.log("Suspects:", generatedCase.suspects.length);
    console.log("Evidence:", generatedCase.evidence.length);
    console.log("Locations:", generatedCase.locations.length);

    console.log("\nCOMPLETE GENERATED CASE");
    console.log(JSON.stringify(generatedCase, null, 2));
    console.log("\nREVIEWING GENERATED CASE...");
    console.log("------------------------------");

    const reviewStartTime = Date.now();

    const review = await reviewCase(generatedCase);

    const reviewDuration = (Date.now() - reviewStartTime) / 1000;

    console.log("\nCASE REVIEW");
    console.log("------------------------------");
    console.log(`Review time: ${reviewDuration.toFixed(2)} seconds`);
    console.log(`Quality score: ${review.qualityScore}/100`);
    console.log(`Status: ${review.isValid ? "APPROVED" : "REJECTED"}`);

    if (review.issues.length > 0) {
      console.log("\nIDENTIFIED ISSUES:");

      review.issues.forEach((issue, index) => {
        console.log(`${index + 1}. ${issue}`);
      });
    }

    console.log("\nINDEPENDENT DETECTIVE INVESTIGATION");
    console.log("------------------------------");

    const detectiveStartTime = Date.now();

    const detectiveResult = await solveCase(generatedCase);

    const detectiveDuration = (Date.now() - detectiveStartTime) / 1000;

    const actualCulprit = generatedCase.suspects.find((suspect) => suspect.id === generatedCase.solution.culpritId);

    const identifiedSuspect = generatedCase.suspects.find((suspect) => suspect.id === detectiveResult.suspectId);

    const correctlySolved = detectiveResult.suspectId === generatedCase.solution.culpritId;

    console.log(`Investigation time: ${detectiveDuration.toFixed(2)} seconds`);

    console.log("\nDETECTIVE VERDICT");
    console.log("------------------------------");

    console.log("Actual culprit:", actualCulprit?.name);
    console.log("Identified suspect:", identifiedSuspect?.name ?? "Inconclusive");
    console.log("Correctly solved:", correctlySolved ? "YES" : "NO");
    console.log("Reasoning:", detectiveResult.reasoning);
    console.log("Supporting evidence:", detectiveResult.evidenceIds.join(", ") || "None");

    console.log("\nFINAL CASE ASSESSMENT");
    console.log("------------------------------");

    console.log("Structural validation: PASSED");
    console.log("AI review:", review.isValid ? "PASSED" : "FAILED");
    console.log("Independent detective:", correctlySolved ? "PASSED" : "FAILED");

    const approved = review.isValid && correctlySolved;

    console.log("Final status:", approved ? "APPROVED" : "REJECTED");
    console.log("\nINDIVIDUAL QUALITY CHECKS");
    console.log("------------------------------");

    for (const [name, check] of Object.entries(review.checks)) {
      console.log(`${name}: ${check.passed ? "PASSED" : "FAILED"}`);
      console.log(`Reasoning: ${check.reasoning}\n`);
    }
  } catch (error) {
    console.error("Case generation test failed:", error);

    process.exitCode = 1;
  } finally {
    printAIUsageSummary();
  }
}

testCaseGeneration();

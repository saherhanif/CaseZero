import dotenv from "dotenv";
import { readFileSync } from "node:fs";

import type { Case } from "../types/case.types";
import type { CasePipelineDependencies } from "../types/casePipeline.types";

import { generateApprovedCase } from "../services/casePipeline.service";
import { validateGeneratedCase } from "../services/caseValidation.service";
import { reviewCase } from "../services/caseReview.service";
import { solveCase } from "../services/caseDetective.service";
import { repairCase } from "../services/caseRepair.service";

dotenv.config();

async function testCasePipelineLive() {
  try {
    const fixture: Case = JSON.parse(readFileSync("src/data/fixtures/lastInventory.case.json", "utf-8"));

    await validateGeneratedCase(fixture, fixture.difficulty);

    const dependencies: CasePipelineDependencies = {
      generateCase: async () => fixture,
      generateCaseDirect: async () => fixture,
      reviewCase,
      solveCase,
      repairCase
    };

    console.log("\nLIVE CASE PIPELINE TEST");
    console.log("------------------------------");
    console.log("Title:", fixture.title);
    console.log("Difficulty:", fixture.difficulty);
    console.log("Generation source: Saved fixture");
    console.log("Maximum repair attempts: 0");

    const startTime = Date.now();

    const result = await generateApprovedCase(
      fixture.difficulty,
      {
        maxRepairAttempts: 0
      },
      dependencies
    );

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log("\nPIPELINE RESULT");
    console.log("------------------------------");
    console.log("Title:", result.caseData.title);
    console.log("Quality score:", result.review.qualityScore);
    console.log("Actual culprit:", result.caseData.solution.culpritId);
    console.log("Identified culprit:", result.detectiveResult.suspectId);
    console.log("Repair attempts:", result.repairAttempts);
    console.log(`Processing time: ${duration} seconds`);
    console.log("Final status: APPROVED");

    console.log("\nLive case pipeline test passed!");
  } catch (error) {
    console.error("Live case pipeline test failed:", error);

    process.exitCode = 1;
  }
}

testCasePipelineLive();

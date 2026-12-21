import dotenv from "dotenv";
import { readFileSync } from "node:fs";

import type { Case } from "../types/case.types";

import { repairCase } from "../services/caseRepair.service";
import { validateGeneratedCase } from "../services/caseValidation.service";

dotenv.config();

async function testCaseRepair() {
  try {
    const originalCase: Case = JSON.parse(readFileSync("src/data/fixtures/maplewood.case.json", "utf-8"));

    await validateGeneratedCase(originalCase, originalCase.difficulty);

    const issues = [
      "Daniel's public description reveals his private embezzlement secret.",
      "Daniel's claimed alibi reveals that no staff meeting actually occurred.",
      "The solution references a coffee cup receipt that does not exist in the evidence.",
      "Linda's public description reveals her private gambling debts.",
      "The vending machine receipt does not clearly establish Daniel's identity or presence.",
      "The solution overstates what fingerprints establish about the timing of the incident."
    ];

    console.log("\nORIGINAL CASE");
    console.log("------------------------------");
    console.log("Title:", originalCase.title);
    console.log("Culprit:", originalCase.solution.culpritId);
    console.log("Required evidence:", originalCase.solution.requiredEvidenceIds.join(", "));

    console.log("\nREPAIRING CASE...");
    console.log("------------------------------");

    const startTime = Date.now();

    const repairedCase = await repairCase(originalCase, issues);

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log("\nCASE REPAIRED AND STRUCTURALLY VALIDATED");
    console.log("------------------------------");
    console.log(`Repair time: ${duration} seconds`);
    console.log("Title:", repairedCase.title);
    console.log("Culprit:", repairedCase.solution.culpritId);
    console.log("Required evidence:", repairedCase.solution.requiredEvidenceIds.join(", "));

    console.log("\nCOMPLETE REPAIRED CASE");
    console.log(JSON.stringify(repairedCase, null, 2));
  } catch (error) {
    console.error("Case repair test failed:", error);

    process.exitCode = 1;
  }
}

testCaseRepair();

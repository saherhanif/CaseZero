import dotenv from "dotenv";

import { generateCase } from "../services/caseGeneration.service";

dotenv.config();

async function testCaseGeneration() {
  try {
    const difficulty = process.argv[2] || "medium";

    if (difficulty !== "easy" && difficulty !== "medium" && difficulty !== "hard") {
      throw new Error("Invalid difficulty");
    }

    console.log(`Generating a new ${difficulty} difficulty case...`);

    const startTime = Date.now();

    const generatedCase = await generateCase(difficulty);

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
  } catch (error) {
    console.error("Case generation test failed:", error);

    process.exitCode = 1;
  }
}

testCaseGeneration();

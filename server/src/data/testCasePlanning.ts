import dotenv from "dotenv";

import { generateCasePlan } from "../services/casePlanning.service";

dotenv.config();

async function testCasePlanning() {
  try {
    const difficulty = process.argv[2] || "medium";

    if (difficulty !== "easy" && difficulty !== "medium" && difficulty !== "hard") {
      throw new Error("Invalid difficulty");
    }

    console.log(`Generating a ${difficulty} difficulty mystery plan...`);

    const startTime = Date.now();

    const plan = await generateCasePlan(difficulty);

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log("\nCASE PLAN GENERATED SUCCESSFULLY");
    console.log("------------------------------");
    console.log(`Generation time: ${duration} seconds`);
    console.log(JSON.stringify(plan, null, 2));
  } catch (error) {
    console.error("Case planning test failed:", error);

    process.exitCode = 1;
  }
}

testCasePlanning();

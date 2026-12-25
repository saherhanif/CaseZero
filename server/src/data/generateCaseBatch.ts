import dotenv from "dotenv";
import mongoose from "mongoose";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import type { Case } from "../types/case.types";

import CaseModel from "../models/case.model";

import { generateApprovedCase, CasePipelineApprovalError } from "../services/casePipeline.service";

import { registerPipelineCase } from "../services/caseLibrary.service";
import { printAIUsageSummary } from "../services/aiUsage.service";

dotenv.config();

function saveGeneratedCase(caseData: Case, status: "approved" | "rejected") {
  const directory = "src/data/generated";

  mkdirSync(directory, { recursive: true });

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");

  const filePath = join(directory, `${status}-${caseData.difficulty}-${timestamp}.case.json`);

  writeFileSync(filePath, JSON.stringify(caseData, null, 2), "utf-8");

  return filePath;
}

async function generateCaseBatch() {
  let approved = 0;
  let rejected = 0;

  const startTime = Date.now();

  try {
    const difficulty = process.argv[2] ?? "medium";
    const count = Number(process.argv[3] ?? 1);
    const mode = process.argv[4] ?? "direct";
    const maxRepairAttempts = Number(process.argv[5] ?? 1);

    if (difficulty !== "easy" && difficulty !== "medium" && difficulty !== "hard") {
      throw new Error("Invalid difficulty");
    }

    if (!Number.isInteger(count) || count < 1 || count > 10) {
      throw new Error("Case count must be between 1 and 10");
    }

    if (mode !== "direct" && mode !== "planned") {
      throw new Error("Invalid generation mode");
    }

    if (!Number.isInteger(maxRepairAttempts) || maxRepairAttempts < 0 || maxRepairAttempts > 2) {
      throw new Error("Maximum repair attempts must be between 0 and 2");
    }

    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
      throw new Error("MONGO_URI is not configured");
    }

    await mongoose.connect(mongoUri);

    await CaseModel.createIndexes();

    const generationModel = mode === "direct" ? "gpt-6.1-terra" : "gpt-4.1-mini";

    console.log("\nCASE GENERATION BATCH");
    console.log("------------------------------");
    console.log("Difficulty:", difficulty);
    console.log("Cases requested:", count);
    console.log("Generation mode:", mode);
    console.log("Generation model:", generationModel);
    console.log("Maximum repair attempts:", maxRepairAttempts);

    for (let i = 0; i < count; i++) {
      console.log(`\nGENERATING CASE ${i + 1}/${count}`);
      console.log("------------------------------");

      try {
        const result = await generateApprovedCase(difficulty, {
          mode,
          maxRepairAttempts
        });

        const filePath = saveGeneratedCase(result.caseData, "approved");

        const storedCase = await registerPipelineCase(result, generationModel);

        approved++;

        console.log("Status: APPROVED");
        console.log("Title:", storedCase.title);
        console.log("Case ID:", storedCase._id.toString());
        console.log("Quality score:", result.review.qualityScore);
        console.log("Repair attempts:", result.repairAttempts);
        console.log("Saved to:", filePath);
      } catch (error) {
        if (!(error instanceof CasePipelineApprovalError)) {
          throw error;
        }

        rejected++;

        const filePath = saveGeneratedCase(error.caseData, "rejected");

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

        console.log("Status: REJECTED");
        console.log("Title:", error.caseData.title);
        console.log("Quality score:", error.review.qualityScore);
        console.log("Repair attempts:", error.repairAttempts);

        error.issues.forEach((issue, index) => {
          console.log(`${index + 1}. ${issue}`);
        });

        console.log("Saved to:", filePath);
      }
    }

    if (rejected > 0) {
      process.exitCode = 1;
    }
  } catch (error) {
    console.error("Batch generation failed:", error);

    process.exitCode = 1;
  } finally {
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log("\nBATCH SUMMARY");
    console.log("------------------------------");
    console.log("Approved and registered:", approved);
    console.log("Rejected:", rejected);
    console.log(`Total processing time: ${duration} seconds`);

    printAIUsageSummary();

    await mongoose.disconnect();
  }
}

generateCaseBatch();

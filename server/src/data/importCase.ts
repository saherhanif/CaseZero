import dotenv from "dotenv";
import mongoose from "mongoose";
import { readFileSync } from "node:fs";

import type { Case, CaseSource } from "../types/case.types";

import CaseModel from "../models/case.model";

import { registerApprovedCase } from "../services/caseLibrary.service";

dotenv.config();

async function importCase() {
  try {
    const [filePath, source, score, generationModel] = process.argv.slice(2);

    if (!filePath) {
      throw new Error("Please provide a case JSON file path");
    }

    if (source !== "handcrafted" && source !== "planned" && source !== "direct") {
      throw new Error("Invalid case source");
    }

    const qualityScore = score === undefined ? undefined : Number(score);

    if (qualityScore !== undefined && (!Number.isInteger(qualityScore) || qualityScore < 0 || qualityScore > 100)) {
      throw new Error("Quality score must be between 0 and 100");
    }

    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
      throw new Error("MONGO_URI is not configured");
    }

    const caseData: Case = JSON.parse(readFileSync(filePath, "utf-8"));

    await mongoose.connect(mongoUri);

    console.log("Connected to MongoDB");

    // Ensure database indexes exist before registration
    await CaseModel.createIndexes();

    console.log("\nIMPORTING CASE");
    console.log("------------------------------");
    console.log("Title:", caseData.title);
    console.log("Difficulty:", caseData.difficulty);
    console.log("Source:", source);
    console.log("Quality score:", qualityScore ?? "Not specified");

    const storedCase = await registerApprovedCase(caseData, {
      source: source as CaseSource,
      qualityScore,
      generationModel
    });

    console.log("\nCASE LIBRARY RESULT");
    console.log("------------------------------");
    console.log("Case ID:", storedCase._id.toString());
    console.log("Title:", storedCase.title);
    console.log("Approval status:", storedCase.library?.approvalStatus);
    console.log("Available:", storedCase.library?.isAvailable);
    console.log("Times played:", storedCase.library?.timesPlayed);
    console.log("Fingerprint:", storedCase.library?.fingerprint);

    const matchingCases = await CaseModel.countDocuments({
      "library.fingerprint": storedCase.library?.fingerprint
    });

    console.log("Matching cases in library:", matchingCases);

    console.log("\nCase registration completed successfully!");
  } catch (error) {
    console.error("Case import failed:", error);

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

importCase();

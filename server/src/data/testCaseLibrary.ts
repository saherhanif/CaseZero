import dotenv from "dotenv";
import mongoose from "mongoose";
import assert from "node:assert/strict";

import type { Difficulty } from "../types/case.types";

import CaseModel from "../models/case.model";

import { selectAvailableCase } from "../services/caseLibrary.service";

dotenv.config();

async function testCaseLibrary() {
  try {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
      throw new Error("MONGO_URI is not configured");
    }

    await mongoose.connect(mongoUri);

    console.log("Connected to MongoDB");

    const difficulties: Difficulty[] = ["easy", "medium", "hard"];

    for (const difficulty of difficulties) {
      console.log(`\n${difficulty.toUpperCase()} DIFFICULTY`);
      console.log("------------------------------");

      const availableCases = await CaseModel.countDocuments({
        difficulty,
        "library.approvalStatus": "approved",
        "library.isAvailable": true
      });

      console.log("Available cases:", availableCases);

      if (availableCases === 0) {
        const selectedCase = await selectAvailableCase(difficulty);

        assert.equal(selectedCase, null);

        console.log("PASSED: Empty case library handled correctly");

        continue;
      }

      const selections = new Map<string, number>();

      for (let i = 0; i < 10; i++) {
        const selectedCase = await selectAvailableCase(difficulty);

        assert.ok(selectedCase);

        assert.equal(selectedCase.difficulty, difficulty);
        assert.equal(selectedCase.library?.approvalStatus, "approved");
        assert.equal(selectedCase.library?.isAvailable, true);
        assert.equal(selectedCase.solution, undefined);

        const count = selections.get(selectedCase.title) ?? 0;

        selections.set(selectedCase.title, count + 1);

        console.log(`Selection ${i + 1}: ${selectedCase.title}`);
      }

      console.log("\nSELECTION DISTRIBUTION");
      console.table(Object.fromEntries(selections));

      console.log("PASSED: Random case selection");
    }

    console.log("\nAll case library tests passed!");
  } catch (error) {
    console.error("Case library test failed:", error);

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

testCaseLibrary();

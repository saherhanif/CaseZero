import mongoose from "mongoose";
import dotenv from "dotenv";

import CaseModel from "../models/case.model";
import { midnightMurder } from "./midnightMurder";

dotenv.config();

async function seedDatabase() {
  try {
    const MONGO_URI = process.env.MONGO_URI;

    if (!MONGO_URI) {
      throw new Error("MONGO_URI is missing");
    }

    await mongoose.connect(MONGO_URI);

    console.log("Connected to MongoDB");

    const existingCase = await CaseModel.findOne({
      title: midnightMurder.title
    });

    if (existingCase) {
      console.log("Case already exists");
    } else {
      await CaseModel.create(midnightMurder);

      console.log("The Midnight Murder added successfully");
    }

  } catch (error) {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();

    console.log("Disconnected from MongoDB");
  }
}

seedDatabase();
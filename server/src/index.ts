import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import { interrogateSuspect } from "./services/ai.service";
import gameRoutes from "./routes/game.routes";
import interrogationRoutes from "./routes/interrogation.routes";
import locationRoutes from "./routes/location.routes";
import evidenceRoutes from "./routes/evidence.routes";
import noteRoutes from "./routes/note.routes";
import hintRoutes from "./routes/hint.routes";
import accusationRoutes from "./routes/accusation.routes";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 8000;
const MONGO_URI = process.env.MONGO_URI!;

app.use(
  cors({
    origin: "http://localhost:5173"
  })
);

app.use(express.json());

app.use("/api/games", gameRoutes);
app.use("/api/interrogations", interrogationRoutes);
app.use("/api/locations", locationRoutes);
app.use("/api/evidence", evidenceRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/hints", hintRoutes);
app.use("/api/accusations", accusationRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to CaseZero API"
  });
});

app.post("/api/interrogate", async (req, res) => {
  try {
    const { question } = req.body;

    if (typeof question !== "string" || !question.trim()) {
      res.status(400).json({
        error: "Question is required"
      });
      return;
    }

    const answer = await interrogateSuspect(question);

    res.json({ answer });
  } catch (error) {
    console.error("AI Error:", error);

    res.status(500).json({
      error: "Failed to generate AI response"
    });
  }
});

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  });

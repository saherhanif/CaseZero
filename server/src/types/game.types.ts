import type { Types } from "mongoose";

export type GameStatus = "in_progress" | "solved" | "failed";

export interface Note {
  id: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Accusation {
  suspectId: string;
  motive: string;
  evidenceIds: string[];
  isCorrect: boolean;
  motiveCorrect: boolean;
}

export interface Game {
  caseId: Types.ObjectId;
  status: GameStatus;
  discoveredEvidenceIds: string[];
  interrogatedSuspectIds: string[];
  visitedLocationIds: string[];
  hintsRemaining: number;
  notes: Note[];
  accusation?: Accusation;
  score: number;
  startedAt: Date;
  completedAt?: Date;
}

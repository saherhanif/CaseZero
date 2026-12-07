import type { Types } from "mongoose";

export type GameStatus = 
  "in_progress" | "solved" | "failed";

export interface Accusation {
  suspectId: string;
  motive: string;
  evidenceIds: string[];
  isCorrect: boolean;
}

export interface Game {
  caseId: Types.ObjectId;
  status: GameStatus;
  discoveredEvidenceIds: string[];
  interrogatedSuspectIds: string[];
  visitedLocationIds: string[];
  hintsRemaining: number;
  notes: string[];
  accusation?: Accusation;
  score: number;
  startedAt: Date;
  completedAt?: Date;
}
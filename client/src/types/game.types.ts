import type { Note } from "./note.types";

export type Difficulty = "easy" | "medium" | "hard";

export interface StartGameResponse {
  message: string;
  gameId: string;
  caseId: string;
  title: string;
  difficulty: Difficulty;
}
export interface Victim {
  name: string;
  age: number;
  occupation: string;
  description: string;
}

export interface Suspect {
  id: string;
  name: string;
  age: number;
  occupation: string;
  relationship: string;
  description: string;
}

export interface Location {
  id: string;
  name: string;
  description: string;
}

export interface CaseData {
  id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  victim: Victim;
  suspects: Suspect[];
  locations: Location[];
  totalEvidence: number;
}

export interface GameResponse {
  gameId: string;
  status: "in_progress" | "solved" | "failed";
  hintsRemaining: number;
  startedAt: string;

  discoveredEvidenceIds: string[];
  interrogatedSuspectIds: string[];
  visitedLocationIds: string[];
  notes: Note[];
  score: number;

  case: CaseData;
}

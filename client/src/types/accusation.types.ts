export interface AccusationRequest {
  suspectId: string;
  motive: string;
  evidenceIds: string[];
}

export interface ScoreBreakdown {
  suspectScore: number;
  evidenceScore: number;
  motiveScore: number;
  totalScore: number;
}

export interface AccusationResponse {
  message: string;
  gameId: string;
  status: "solved" | "failed";
  isCorrect: boolean;
  motiveCorrect: boolean;
  score: number;
  scoreBreakdown: ScoreBreakdown;
  completedAt: string;
}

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

export interface AccusationResult {
  gameId: string;
  caseTitle: string;
  difficulty: "easy" | "medium" | "hard";
  status: "solved" | "failed";
  score: number;
  scoreBreakdown: ScoreBreakdown;
  durationSeconds: number;

  accusation: {
    suspectId: string;
    suspectName: string;
    motive: string;
    evidenceIds: string[];
    isCorrect: boolean;
    motiveCorrect: boolean;
  };

  solution: {
    culpritId: string;
    culpritName: string;
    motive: string;
    explanation: string;
    requiredEvidenceIds: string[];
  };

  statistics: {
    suspectsQuestioned: number;
    totalSuspects: number;
    evidenceCollected: number;
    totalEvidence: number;
    locationsExplored: number;
    totalLocations: number;
  };

  evidenceReview: {
    id: string;
    name: string;
    collected: boolean;
    submitted: boolean;
  }[];

  startedAt: string;
  completedAt: string;
}

export interface MotiveEvaluationContext {
  actualMotive: string;
  submittedMotive: string;
}

export interface ScoreBreakdown {
  suspectScore: number;
  evidenceScore: number;
  motiveScore: number;
  totalScore: number;
}

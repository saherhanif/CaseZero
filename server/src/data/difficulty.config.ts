import type { Difficulty } from "../types/case.types";

interface DifficultyConfig {
  suspects: number;
  evidence: number;
  locations: number;
  requiredEvidence: number;
  hints: number;
  complexity: string;
}

export const difficultyConfig: Record<Difficulty, DifficultyConfig> = {
  easy: {
    suspects: 3,
    evidence: 5,
    locations: 4,
    requiredEvidence: 2,
    hints: -1,
    complexity: "Simple mystery with clear connections and few misleading clues."
  },

  medium: {
    suspects: 5,
    evidence: 10,
    locations: 7,
    requiredEvidence: 4,
    hints: 3,
    complexity: "Moderately complex mystery with conflicting alibis and several misleading clues."
  },

  hard: {
    suspects: 6,
    evidence: 15,
    locations: 9,
    requiredEvidence: 5,
    hints: 0,
    complexity: "Complex mystery with interconnected secrets, subtle contradictions and multiple believable motives."
  }
};

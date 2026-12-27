import type { Difficulty } from "../types/case.types";

interface DifficultyConfig {
  suspects: number;
  evidence: number;
  locations: number;
  requiredEvidence: number;
  hints: number;
  complexity: string;
  designRules: string[];
}

export const difficultyConfig: Record<Difficulty, DifficultyConfig> = {
  easy: {
    suspects: 3,
    evidence: 5,
    locations: 4,
    requiredEvidence: 2,
    hints: -1,
    complexity: "Straightforward mystery designed for beginner detectives.",

    designRules: [
      "Use simple and understandable logical deductions.",
      "Establish clear connections between the required evidence and the culprit.",
      "Keep the incident timeline straightforward.",
      "Make significant alibi contradictions easy to recognize.",
      "Include limited and easily explainable misleading clues.",
      "Avoid complicated chains of dependent assumptions.",
      "The required clues must collectively support the intended solution."
    ]
  },

  medium: {
    suspects: 5,
    evidence: 10,
    locations: 7,
    requiredEvidence: 4,
    hints: 3,
    complexity: "Moderately complex mystery requiring comparison of evidence, alibis and suspect statements.",

    designRules: [
      "Require meaningful connections between multiple evidence items.",
      "Include conflicting statements and believable false alibis.",
      "Provide multiple initially plausible suspects.",
      "Include red herrings that can be resolved through investigation.",
      "Require the detective to distinguish facts from assumptions.",
      "Avoid making a single clue reveal the entire solution.",
      "Resolve alternative theories through discoverable evidence.",
      "The required evidence must collectively distinguish the actual culprit."
    ]
  },

  hard: {
    suspects: 6,
    evidence: 15,
    locations: 9,
    requiredEvidence: 5,
    hints: 0,
    complexity: "Advanced mystery requiring multi-stage deduction, interconnected evidence and elimination of competing theories.",

    designRules: [
      "Require multiple stages of logical deduction.",
      "Include at least two initially plausible alternative suspect theories.",
      "Use interconnected evidence that requires careful comparison.",
      "Include convincing contradictions and misleading information.",
      "Use complementary evidence from different sources where possible.",
      "Make required clues contribute distinct facts to the investigation.",
      "Require interpretation rather than simply collecting direct answers.",
      "Avoid relying entirely on a straightforward surveillance identification chain.",
      "Establish every essential logical premise through discoverable evidence.",
      "Explicitly support assumptions about identity, timing and exclusivity.",
      "Resolve significant alternative explanations without relying on speculation.",
      "Ensure optional evidence is not necessary to establish essential deductions.",
      "Difficulty must arise from reasoning rather than missing information."
    ]
  }
};

export function getDifficultyInstructions(difficulty: Difficulty): string {
  const config = difficultyConfig[difficulty];

  return [
    `Difficulty: ${difficulty}`,
    `Number of suspects: ${config.suspects}`,
    `Number of evidence items: ${config.evidence}`,
    `Number of locations: ${config.locations}`,
    `Number of required clues: ${config.requiredEvidence}`,
    `Complexity: ${config.complexity}`,
    "",
    "DIFFICULTY-SPECIFIC DESIGN RULES:",
    ...config.designRules.map((rule) => `- ${rule}`)
  ].join("\n");
}

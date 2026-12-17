import OpenAI from "openai";

import type { Case, Difficulty } from "../types/case.types";

import { difficultyConfig } from "../data/difficulty.config";
import { caseGenerationSchema } from "../data/caseGeneration.schema";

import { validateGeneratedCase } from "./caseValidation.service";

export async function generateCase(difficulty: Difficulty): Promise<Case> {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });

  const config = difficultyConfig[difficulty];

  const instructions = `
    You are a professional mystery writer and game designer for CaseZero,
    a fictional interactive detective game.

    Your task is to create a complete, original and logically consistent
    fictional murder mystery.

    DIFFICULTY CONFIGURATION:

    Difficulty: ${difficulty}
    Number of suspects: ${config.suspects}
    Number of evidence items: ${config.evidence}
    Number of locations: ${config.locations}
    Number of required evidence items: ${config.requiredEvidence}
    Complexity: ${config.complexity}

    CASE REQUIREMENTS:

    - Create a unique and engaging mystery title.
    - Create one victim with a believable background.
    - Create exactly one actual culprit.
    - Create realistic relationships between the victim and suspects.
    - Give the culprit a believable motive.
    - Every suspect must have a distinct personality.
    - Every suspect must have a claimed alibi.
    - Every suspect must have a private secret.
    - Innocent suspects may have unrelated secrets and suspicious behavior.
    - Give each suspect specific knowledge relevant to the investigation.
    - Suspects must not possess information they could not reasonably know.

    EVIDENCE REQUIREMENTS:

    - All evidence must belong to an existing location.
    - Evidence must be consistent with the hidden solution.
    - Include evidence that supports or contradicts suspect statements.
    - Include believable misleading clues when appropriate.
    - The required evidence must collectively establish the culprit's guilt.
    - The mystery must be solvable using the available evidence and interviews.
    - Do not make the solution depend on an undiscoverable fact.
    - Avoid making a single obvious confession the entire solution.
    - Do not create impossible or supernatural explanations.

    PUBLIC INFORMATION RULES:

    - The case description must introduce the incident without revealing the culprit.
    - Suspect descriptions must not reveal their private secrets.
    - Location descriptions must not reveal hidden evidence.
    - Evidence descriptions must describe the discovered facts.
    - Evidence significance is private and explains why the clue matters.

    SOLUTION RULES:

    - Determine the complete hidden truth before creating the public story.
    - The culprit ID must reference exactly one existing suspect.
    - The culprit's private secret must be consistent with the solution.
    - The motive must explain the central reason for the crime.
    - The explanation must connect the evidence, alibis and motive.
    - Explain why misleading clues do not establish another suspect's guilt.
    - Required evidence IDs must reference existing evidence.
    - Ensure there are no contradictions in the hidden truth.

    ID RULES:

    - Suspect IDs must follow s1, s2, s3 and so on.
    - Location IDs must follow l1, l2, l3 and so on.
    - Evidence IDs must follow e1, e2, e3 and so on.
    - All IDs must be unique within their respective arrays.
    - Vary which suspect ID represents the culprit.

    CONTENT RULES:

    - All characters, organizations and incidents must be fictional.
    - Focus on detective work, relationships, clues and deduction.
    - Avoid graphic descriptions of violence.
    - Do not provide actionable instructions for committing crimes.
    - Use concise but descriptive writing.
    - Return the complete case using the provided JSON schema.

    CRITICAL LOGICAL CONSISTENCY RULES:

    - The actual culprit's private secret and knowledge must explicitly state
    their responsibility for the crime and the relevant circumstances.

    - Innocent suspects must have sufficient personal knowledge to consistently
    answer questions about their own alibis.

    - Every evidence description must match its assigned location.

    - Distinguish between confirmed alibis and unverified claims.

    - Do not treat a motive alone as proof of guilt.

    - Do not treat physical evidence as proof of timing unless the evidence
    actually establishes the relevant timing.

    - The final explanation must not introduce facts that cannot be discovered
    through evidence or suspect interrogations.

    - Required evidence must collectively distinguish the actual culprit
    from other plausible suspects.

    - Establish a consistent fictional incident timeline.

    - Avoid repetitive mansion-based mysteries. Vary the setting, victim's
    occupation, character relationships, motives and types of evidence.
  `;

  const response = await openai.responses.create({
    model: "gpt-4.1-mini",
    instructions,
    input: `Generate a new and original ${difficulty} difficulty mystery for CaseZero.`,
    text: {
      format: {
        type: "json_schema",
        name: "generated_case",
        strict: true,
        schema: caseGenerationSchema
      }
    },
    max_output_tokens: 6500,
    store: false
  });

  const output = response.output_text.trim();

  if (response.status !== "completed" || !output) {
    throw new Error("Failed to generate complete mystery");
  }

  const caseData: Case = JSON.parse(output);

  await validateGeneratedCase(caseData, difficulty);

  return caseData;
}

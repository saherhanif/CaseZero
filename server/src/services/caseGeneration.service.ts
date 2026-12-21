import OpenAI from "openai";

import type { Case, Difficulty } from "../types/case.types";

import { difficultyConfig } from "../data/difficulty.config";
import { caseGenerationSchema } from "../data/caseGeneration.schema";

import { validateGeneratedCase } from "./caseValidation.service";
import { generateCasePlan } from "./casePlanning.service";
import { recordAIUsage } from "./aiUsage.service";

export async function generateCase(difficulty: Difficulty): Promise<Case> {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });

  const config = difficultyConfig[difficulty];
  const plan = await generateCasePlan(difficulty);

  const instructions = `
    You are a professional mystery writer and game designer for CaseZero,
    a fictional interactive detective game.

    Your task is to expand an existing mystery plan into a complete,
    original and logically consistent fictional murder mystery.

    You will receive a previously generated mystery plan containing
    the hidden truth, culprit, motive, timeline, suspect information
    and required clues.

    The supplied plan is the foundation of the case.
    Do not create an unrelated mystery.

    DIFFICULTY CONFIGURATION:

    Difficulty: ${difficulty}
    Number of suspects: ${config.suspects}
    Number of evidence items: ${config.evidence}
    Number of locations: ${config.locations}
    Number of required evidence items: ${config.requiredEvidence}
    Complexity: ${config.complexity}

    PLAN EXPANSION RULES:

    - Preserve the title, victim name and original setting.
    - Preserve the planned culprit ID and motive.
    - Preserve all suspect IDs and names.
    - Preserve the established hidden truth and incident window.
    - Preserve each suspect's claimed alibi and actual whereabouts.
    - Use each suspect's private truth when generating their
      private secret and knowledge.
    - The culprit's private knowledge must explicitly establish
      their responsibility for the incident.
    - Include every required clue from the plan using its original ID.
    - Preserve the observable facts established by each required clue.
    - Important observable facts must appear in evidence descriptions,
      not exclusively in private evidence significance.
    - Use the remaining evidence slots to corroborate alibis,
      resolve contradictions and create believable misleading clues.
    - Ensure planned alibi verification can be discovered through
      evidence or suspect interrogations.
    - Do not introduce new facts that contradict the original plan.
    - Expand the plan to satisfy the complete difficulty configuration.
    - Keep the hidden truth private.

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

    - Use the complete hidden truth established in the supplied mystery plan.  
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
    input: JSON.stringify({
      task: "Expand this mystery plan into a complete playable case.",
      difficulty,
      plan
    }),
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

  recordAIUsage("case-generation", response.model, response.usage);
  const output = response.output_text.trim();

  if (response.status !== "completed" || !output) {
    throw new Error("Failed to generate complete mystery");
  }

  const caseData: Case = JSON.parse(output);

  await validateGeneratedCase(caseData, difficulty);

  // Validate consistency with the mystery plan
  if (caseData.title !== plan.title) {
    throw new Error("Generated case title differs from the plan");
  }

  if (caseData.victim.name !== plan.victimName) {
    throw new Error("Generated victim differs from the plan");
  }

  if (caseData.solution.culpritId !== plan.culpritId) {
    throw new Error("Generated culprit differs from the plan");
  }

  // Verify planned suspects
  for (const plannedSuspect of plan.suspects) {
    const suspect = caseData.suspects.find((item) => item.id === plannedSuspect.id);

    if (!suspect || suspect.name !== plannedSuspect.name) {
      throw new Error(`Generated suspect ${plannedSuspect.id} differs from the plan`);
    }
  }

  // Verify planned required evidence
  const generatedRequiredIds = new Set(caseData.solution.requiredEvidenceIds);

  const plannedRequiredIds = new Set(plan.requiredClues.map((clue) => clue.id));

  if (generatedRequiredIds.size !== plannedRequiredIds.size || ![...plannedRequiredIds].every((id) => generatedRequiredIds.has(id))) {
    throw new Error("Required evidence differs from the plan");
  }

  return caseData;
}

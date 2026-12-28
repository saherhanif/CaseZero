import OpenAI from "openai";

import type { Difficulty } from "../types/case.types";
import type { CasePlan } from "../types/casePlan.types";

import { difficultyConfig, getDifficultyInstructions } from "../data/difficulty.config";
import { casePlanSchema } from "../data/caseGeneration.schema";
import { generateCaseConstraints } from "./caseRandomization.service";
import { recordAIUsage } from "./aiUsage.service";

export async function generateCasePlan(difficulty: Difficulty): Promise<CasePlan> {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });

  const config = difficultyConfig[difficulty];
  const constraints = generateCaseConstraints(difficulty);

  const instructions = `
    You are a mystery architect for CaseZero,
    a fictional interactive detective game.

    Your task is to design the logical foundation
    of a solvable fictional murder mystery.

    Do not generate the complete playable case yet.

    DIFFICULTY CONFIGURATION:

    ${getDifficultyInstructions(difficulty)}

    Apply these design rules when constructing the mystery plan.
    Establish the logical foundation for the complete case,
    but return only the information required by the planning schema.

    BACKEND-GENERATED CONSTRAINTS:

    Required culprit ID: ${constraints.culpritId}
    Required clue IDs: ${constraints.requiredEvidenceIds.join(", ")}

    - The culprit must have exactly the specified culprit ID.
    - Do not choose a different culprit ID.
    - Use all specified required clue IDs.
    - Do not replace, add or omit required clue IDs.
    - Design the hidden truth and evidence around these constraints.
    - These selections are mandatory, not suggestions.

    HIDDEN TRUTH:

    - Create an original fictional setting and victim.
    - The victim must be deceased.
    - Establish exactly one actual culprit.
    - Establish what happened and why.
    - Create a consistent fictional incident timeline.
    - The hidden truth must explain the central incident.
    - Avoid graphic or actionable descriptions of crimes.

    SUSPECT PLANNING:

    - Create exactly ${config.suspects} suspects.
    - Assign suspect IDs sequentially from s1.
    - Give each suspect a distinct role and relationship to the victim.
    - Establish each suspect's claimed alibi.
    - Establish what each suspect actually knows.
    - The culprit's private truth must explicitly establish
      their responsibility for the murder.
    - Innocent suspects may conceal unrelated secrets.

    REQUIRED CLUE PLANNING:

    - Create exactly ${config.requiredEvidence} required clues.
    - Each required clue must use one of the backend-selected evidence IDs.
    - Every backend-selected evidence ID must be used exactly once.
    - Every required clue must describe a discoverable fact.
    - Explain what each individual fact logically establishes.
    - Required clues must collectively distinguish the culprit
      from all other plausible suspects.
    - Do not confuse suspicion with proof.
    - A possible motive alone is not sufficient.
    - An unidentified person cannot establish a suspect's presence.
    - A reservation or schedule alone cannot confirm attendance.
    - The key facts must be available to the player,
      not hidden exclusively in the solution.
    - Do not introduce facts that the evidence does not establish.

    DIFFICULTY RULES:

    - Easy mysteries should require straightforward deduction.
    - Medium mysteries should require connecting multiple facts.
    - Hard mysteries should contain deeper contradictions
      and believable misleading information.
    - Higher difficulty must not mean insufficient evidence.
   
    TIMELINE AND ALIBI REQUIREMENTS:

    - Establish a specific time or estimated time window of death.
    - The incidentWindow must be consistent with the timeline.
    - The private timeline must include the fatal incident itself.
    - Establish every suspect's actual whereabouts during the incident.
    - Distinguish claimed whereabouts from actual whereabouts.
    - Explain how each alibi can be verified or contradicted.
    - Do not invent supporting evidence outside the planned clues
    unless it can be included in the remaining evidence budget.
    - Unverified alibis must be clearly identified as unverified.
    - A phone call does not contradict being physically alone.
    - The required clues must collectively connect the culprit
    to the incident, not merely establish a possible motive.
    - Suspicious behavior and unrelated secrets are not proof of guilt.

    QUALITY RULES:

    - Ensure the mystery has one logically supported solution.
    - Consider alternative explanations before finalizing the plan.
    - Ensure the culprit can be distinguished without relying
      on a confession.
    - Vary settings, professions, relationships and motives.
    - All characters and incidents must be fictional.
    - Return only the requested structured mystery plan.
  `;

  const response = await openai.responses.create({
    model: "gpt-4.1-mini",

    instructions,

    input: `Design a logically solvable ${difficulty} difficulty murder mystery plan for CaseZero.`,

    text: {
      format: {
        type: "json_schema",
        name: "case_plan",
        strict: true,
        schema: casePlanSchema
      }
    },

    max_output_tokens: 4000,
    store: false
  });

  recordAIUsage("case-planning", response.model, response.usage);
  const output = response.output_text.trim();

  if (response.status !== "completed" || !output) {
    throw new Error("Failed to generate case plan");
  }

  const plan: CasePlan = JSON.parse(output);

  if (plan.suspects.length !== config.suspects) {
    throw new Error("Invalid number of planned suspects");
  }

  if (plan.requiredClues.length !== config.requiredEvidence) {
    throw new Error("Invalid number of planned clues");
  }

  const suspectIds = new Set(plan.suspects.map((suspect) => suspect.id));

  const expectedSuspectIds = Array.from({ length: config.suspects }, (_, index) => `s${index + 1}`);

  if (suspectIds.size !== config.suspects || !expectedSuspectIds.every((id) => suspectIds.has(id))) {
    throw new Error("Invalid planned suspect IDs");
  }

  if (!suspectIds.has(plan.culpritId)) {
    throw new Error("Invalid planned culprit ID");
  }

  const clueIds = new Set(plan.requiredClues.map((clue) => clue.id));

  const availableEvidenceIds = new Set(Array.from({ length: config.evidence }, (_, index) => `e${index + 1}`));

  if (clueIds.size !== config.requiredEvidence || !plan.requiredClues.every((clue) => availableEvidenceIds.has(clue.id))) {
    throw new Error("Invalid planned clue IDs");
  }

  // Verify backend-selected culprit
  if (plan.culpritId !== constraints.culpritId) {
    throw new Error("Planned culprit differs from backend selection");
  }

  // Verify backend-selected required clues
  const expectedClueIds = new Set(constraints.requiredEvidenceIds);

  if (clueIds.size !== expectedClueIds.size || ![...expectedClueIds].every((id) => clueIds.has(id))) {
    throw new Error("Planned required clues differ from backend selection");
  }

  return plan;
}

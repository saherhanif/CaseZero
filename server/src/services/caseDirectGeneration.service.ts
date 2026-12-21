import OpenAI from "openai";

import type { Case, Difficulty } from "../types/case.types";

import { difficultyConfig } from "../data/difficulty.config";
import { caseGenerationSchema } from "../data/caseGeneration.schema";

import { generateCaseConstraints } from "./caseRandomization.service";
import { validateGeneratedCase } from "./caseValidation.service";
import { recordAIUsage } from "./aiUsage.service";

export async function generateCaseDirect(difficulty: Difficulty): Promise<Case> {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });

  const config = difficultyConfig[difficulty];
  const constraints = generateCaseConstraints(difficulty);

  const instructions = `
    You are a professional mystery architect and game designer
    for CaseZero, a fictional interactive detective game.

    Your task is to create a complete, original, fair and
    logically solvable fictional murder mystery.

    DIFFICULTY CONFIGURATION:

    Difficulty: ${difficulty}
    Number of suspects: ${config.suspects}
    Number of evidence items: ${config.evidence}
    Number of locations: ${config.locations}
    Number of required clues: ${config.requiredEvidence}
    Complexity: ${config.complexity}

    BACKEND CONSTRAINTS:

    Culprit ID: ${constraints.culpritId}
    Required evidence IDs: ${constraints.requiredEvidenceIds.join(", ")}

    These constraints are mandatory.

    MYSTERY DESIGN PROCESS:

    Before constructing the final case, establish:

    1. The complete hidden truth.
    2. The culprit's motive and responsibility.
    3. A consistent incident timeline.
    4. The actual whereabouts of every suspect.
    5. Each suspect's claimed alibi.
    6. Discoverable evidence supporting the hidden truth.
    7. Believable alternative suspects and red herrings.
    8. A logically supported final solution.

    CASE REQUIREMENTS:

    - Create exactly one deceased victim.
    - Create exactly one actual culprit.
    - Use the backend-selected culprit ID.
    - Use the backend-selected required evidence IDs.
    - Follow the exact difficulty configuration.
    - Give every suspect a distinct personality, relationship,
      claimed alibi, private secret and relevant knowledge.
    - The culprit's private secret must explicitly establish
      responsibility for the victim's death.
    - Innocent suspects may conceal unrelated secrets.
    - Establish a consistent incident window and timeline.

    EVIDENCE REQUIREMENTS:

    - Required evidence must collectively distinguish the culprit
      from all other plausible suspects.
    - Every important conclusion must be supported by
      discoverable facts.
    - All evidence must belong to an existing location.
    - Evidence descriptions must contain the observable facts.
    - Evidence significance must not introduce unsupported facts.
    - Do not treat motive alone as proof of guilt.
    - Do not treat unidentified individuals as specific suspects.
    - Do not assume fingerprints establish timing.
    - Do not assume a receipt, reservation or schedule
      establishes continuous attendance.
    - Additional clues may reinforce the solution or explain
      misleading information.

    ALIBI REQUIREMENTS:

    - Distinguish claimed alibis from actual whereabouts.
    - False alibis are allowed.
    - Clearly establish which alibis can be verified.
    - Do not dismiss alternative suspects using unsupported claims.
    - Claimed alibis must not reveal their own falsehood.

    PUBLIC INFORMATION RULES:

    - Never expose private secrets in public descriptions.
    - Public relationships and personality fields must not
      disclose hidden information.
    - Do not reveal the culprit in the case introduction.
    - Location descriptions must not expose hidden evidence.
    - Keep the solution and private character knowledge separate
      from public information.

    SOLUTION REQUIREMENTS:

    - Explain the culprit's motive.
    - Explain how the required evidence supports the solution.
    - Resolve significant misleading clues and contradictions.
    - Never reference evidence that does not exist.
    - The explanation must not rely on undiscoverable facts.

    DIFFICULTY RULES:

    - Easy cases should require straightforward deductions.
    - Medium cases should require connecting multiple facts.
    - Hard cases should contain more complex contradictions
      and believable red herrings.
    - Difficulty must never come from insufficient evidence.

    ID RULES:

    - Suspect IDs must follow s1, s2, s3 and so on.
    - Location IDs must follow l1, l2, l3 and so on.
    - Evidence IDs must follow e1, e2, e3 and so on.
    - All IDs must be unique within their respective arrays.

    REQUIRED EVIDENCE DESIGN:

    - Treat the required evidence as a complete logical foundation
      for the solution.
    - Essential facts must be present in the required evidence set.
    - If a deduction depends on comparing timestamps, the required
      evidence must establish that the timestamps are comparable.
    - If a deduction depends on exclusive presence at a location,
      the evidence must establish that exclusivity.
    - Clearly distinguish direct observations from interpretations.
    - Do not rely on unrelated evidence to complete an otherwise
      unsupported deduction.
    - Optional evidence should strengthen the investigation,
      explain red herrings or provide additional context.
    - Private secrets unrelated to the central crime may be
      discovered through suspect interrogation.

    FINAL QUALITY CHECK:

    Before returning the case, verify that:

    - The culprit and required evidence match the backend constraints.
    - All difficulty requirements are satisfied.
    - The timeline is internally consistent.
    - The required evidence supports the intended culprit.
    - No public descriptions reveal private secrets.
    - The solution contains no unsupported conclusions.
    - The mystery is fair and logically solvable.

    CONTENT RULES:

    - All characters, organizations and incidents must be fictional.
    - Vary settings, professions, relationships and motives.
    - Avoid graphic descriptions of violence.
    - Do not provide actionable instructions for committing crimes.
    - Return the complete case using the provided JSON schema.
  `;

  const response = await openai.responses.create({
    model: "gpt-6.1-terra",

    reasoning: {
      effort: "medium"
    },

    instructions,

    input: `Generate a complete ${difficulty} difficulty murder mystery for CaseZero.`,

    text: {
      format: {
        type: "json_schema",
        name: "direct_generated_case",
        strict: true,
        schema: caseGenerationSchema
      }
    },

    max_output_tokens: 10000,
    store: false
  });

  recordAIUsage("direct-generation", response.model, response.usage);
  const output = response.output_text.trim();

  if (response.status !== "completed" || !output) {
    throw new Error("Failed to generate direct mystery");
  }

  const caseData: Case = JSON.parse(output);

  await validateGeneratedCase(caseData, difficulty);

  // Validate backend-selected culprit
  if (caseData.solution.culpritId !== constraints.culpritId) {
    throw new Error("Generated culprit differs from backend selection");
  }

  // Validate backend-selected required evidence
  const expectedIds = new Set(constraints.requiredEvidenceIds);
  const generatedIds = new Set(caseData.solution.requiredEvidenceIds);

  if (generatedIds.size !== expectedIds.size || ![...expectedIds].every((id) => generatedIds.has(id))) {
    throw new Error("Generated required evidence differs from backend selection");
  }

  return caseData;
}

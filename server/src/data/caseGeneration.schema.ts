function objectSchema(properties: Record<string, unknown>) {
  return {
    type: "object",
    properties,
    required: Object.keys(properties),
    additionalProperties: false
  };
}

function arraySchema(items: Record<string, unknown>) {
  return {
    type: "array",
    items
  };
}

const stringSchema = { type: "string" };
const integerSchema = { type: "integer" };

const victimSchema = objectSchema({
  name: stringSchema,
  age: integerSchema,
  occupation: stringSchema,
  description: stringSchema
});

const suspectSchema = objectSchema({
  id: stringSchema,
  name: stringSchema,
  age: integerSchema,
  occupation: stringSchema,
  relationship: stringSchema,
  description: stringSchema,
  personality: stringSchema,
  alibi: stringSchema,
  secret: stringSchema,
  knowledge: arraySchema(stringSchema)
});

const locationSchema = objectSchema({
  id: stringSchema,
  name: stringSchema,
  description: stringSchema
});

const evidenceSchema = objectSchema({
  id: stringSchema,
  name: stringSchema,
  description: stringSchema,
  locationId: stringSchema,
  significance: stringSchema
});

const solutionSchema = objectSchema({
  culpritId: stringSchema,
  motive: stringSchema,
  explanation: stringSchema,
  requiredEvidenceIds: arraySchema(stringSchema)
});

export const caseGenerationSchema = objectSchema({
  title: stringSchema,
  description: stringSchema,

  difficulty: {
    type: "string",
    enum: ["easy", "medium", "hard"]
  },

  victim: victimSchema,
  suspects: arraySchema(suspectSchema),
  locations: arraySchema(locationSchema),
  evidence: arraySchema(evidenceSchema),
  solution: solutionSchema
});

const suspectPlanSchema = objectSchema({
  id: stringSchema,
  name: stringSchema,
  role: stringSchema,
  claimedAlibi: stringSchema,
  actualWhereabouts: stringSchema,
  alibiVerification: stringSchema,
  privateTruth: stringSchema
});

const requiredCluePlanSchema = objectSchema({
  id: stringSchema,
  observedFact: stringSchema,
  deduction: stringSchema
});

export const casePlanSchema = objectSchema({
  title: stringSchema,
  setting: stringSchema,
  victimName: stringSchema,
  culpritId: stringSchema,
  motive: stringSchema,
  hiddenTruth: stringSchema,
  incidentWindow: stringSchema,
  timeline: arraySchema(stringSchema),
  suspects: arraySchema(suspectPlanSchema),
  requiredClues: arraySchema(requiredCluePlanSchema)
});

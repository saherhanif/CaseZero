import { caseReviewCheckNames } from "../types/caseReview.types";

const checkSchema = {
  type: "object",
  properties: {
    passed: {
      type: "boolean"
    },
    reasoning: {
      type: "string"
    }
  },
  required: ["passed", "reasoning"],
  additionalProperties: false
};

export const caseReviewSchema = {
  type: "object",
  properties: {
    qualityScore: {
      type: "integer"
    },
    checks: {
      type: "object",
      properties: Object.fromEntries(caseReviewCheckNames.map((name) => [name, checkSchema])),
      required: [...caseReviewCheckNames],
      additionalProperties: false
    }
  },
  required: ["qualityScore", "checks"],
  additionalProperties: false
};

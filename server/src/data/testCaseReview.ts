import assert from "node:assert/strict";

import { caseReviewCheckNames } from "../types/caseReview.types";

import { evaluateCaseReview } from "../services/caseReview.service";

const passedChecks = Object.fromEntries(
  caseReviewCheckNames.map((name) => [
    name,
    {
      passed: true,
      reasoning: "Quality requirement satisfied."
    }
  ])
);

// Test 1: All checks pass
const validReview = evaluateCaseReview({
  qualityScore: 95,
  checks: passedChecks
});

assert.equal(validReview.isValid, true);
assert.equal(validReview.issues.length, 0);

console.log("Test 1 PASSED: Valid case approved");

// Test 2: One failed check overrides a high quality score
const invalidReview = evaluateCaseReview({
  qualityScore: 99,
  checks: {
    ...passedChecks,
    privateInformationSafety: {
      passed: false,
      reasoning: "Public suspect description exposes a private secret."
    }
  }
});

assert.equal(invalidReview.isValid, false);
assert.equal(invalidReview.issues.length, 1);

console.log("Test 2 PASSED: Failed check overrides quality score");

// Test 3: Multiple failed checks
const multipleFailures = evaluateCaseReview({
  qualityScore: 70,
  checks: {
    ...passedChecks,
    culpritKnowledge: {
      passed: false,
      reasoning: "Culprit does not know their involvement."
    },
    solutionSupport: {
      passed: false,
      reasoning: "Solution references nonexistent evidence."
    }
  }
});

assert.equal(multipleFailures.isValid, false);
assert.equal(multipleFailures.issues.length, 2);

console.log("Test 3 PASSED: Multiple issues detected");

// Test 4: Missing quality checks
const incompleteChecks = { ...passedChecks };

delete incompleteChecks.culpritKnowledge;

assert.throws(() =>
  evaluateCaseReview({
    qualityScore: 90,
    checks: incompleteChecks
  })
);

console.log("Test 4 PASSED: Incomplete review rejected");

// Test 5: Invalid quality score
assert.throws(() =>
  evaluateCaseReview({
    qualityScore: 120,
    checks: passedChecks
  })
);

console.log("Test 5 PASSED: Invalid score rejected");

// Test 6: Invalid check format
assert.throws(() =>
  evaluateCaseReview({
    qualityScore: 90,
    checks: {
      ...passedChecks,
      timelineConsistency: {
        passed: "true",
        reasoning: "Invalid boolean format."
      }
    }
  })
);

console.log("Test 6 PASSED: Invalid check format rejected");

console.log("\nAll reviewer tests passed!");

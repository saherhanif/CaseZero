import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import type { Case } from "../types/case.types";
import type { CaseReview } from "../types/caseReview.types";
import type { DetectiveResult } from "../types/caseDetective.types";
import type { CasePipelineDependencies } from "../types/casePipeline.types";

import { caseReviewCheckNames } from "../types/caseReview.types";

import { evaluateCaseReview } from "../services/caseReview.service";
import { generateApprovedCase } from "../services/casePipeline.service";

const fixture: Case = JSON.parse(readFileSync("src/data/fixtures/lastInventory.case.json", "utf-8"));

const passedChecks = Object.fromEntries(
  caseReviewCheckNames.map((name) => [
    name,
    {
      passed: true,
      reasoning: "Quality requirement satisfied."
    }
  ])
);

const approvedReview = evaluateCaseReview({
  qualityScore: 98,
  checks: passedChecks
});

const rejectedReview = evaluateCaseReview({
  qualityScore: 60,
  checks: {
    ...passedChecks,
    solutionSupport: {
      passed: false,
      reasoning: "The solution contains unsupported conclusions."
    }
  }
});

const correctDetective: DetectiveResult = {
  suspectId: fixture.solution.culpritId,
  reasoning: "The evidence supports the intended culprit.",
  evidenceIds: fixture.solution.requiredEvidenceIds
};

const inconclusiveDetective: DetectiveResult = {
  suspectId: null,
  reasoning: "The available evidence is insufficient.",
  evidenceIds: []
};

function createMockDependencies(reviews: CaseReview[], detectives: DetectiveResult[]) {
  const calls = {
    planned: 0,
    direct: 0,
    review: 0,
    detective: 0,
    repair: 0
  };

  const dependencies: CasePipelineDependencies = {
    generateCase: async () => {
      calls.planned++;

      return fixture;
    },

    generateCaseDirect: async () => {
      calls.direct++;

      return fixture;
    },

    reviewCase: async () => {
      const index = Math.min(calls.review, reviews.length - 1);

      calls.review++;

      return reviews[index];
    },

    solveCase: async () => {
      const index = Math.min(calls.detective, detectives.length - 1);

      calls.detective++;

      return detectives[index];
    },

    repairCase: async () => {
      calls.repair++;

      return fixture;
    }
  };

  return {
    dependencies,
    calls
  };
}

async function testCasePipeline() {
  // Test 1: Immediate approval without repair
  {
    const { dependencies, calls } = createMockDependencies([approvedReview], [correctDetective]);

    const result = await generateApprovedCase("medium", { mode: "direct" }, dependencies);

    assert.equal(result.repairAttempts, 0);
    assert.equal(calls.direct, 1);
    assert.equal(calls.planned, 0);
    assert.equal(calls.review, 1);
    assert.equal(calls.detective, 1);
    assert.equal(calls.repair, 0);

    console.log("Test 1 PASSED: Immediate approval");
  }

  // Test 2: Failed review followed by successful repair
  {
    const { dependencies, calls } = createMockDependencies([rejectedReview, approvedReview], [correctDetective]);

    const result = await generateApprovedCase("medium", { mode: "planned", maxRepairAttempts: 1 }, dependencies);

    assert.equal(result.repairAttempts, 1);
    assert.equal(calls.planned, 1);
    assert.equal(calls.review, 2);
    assert.equal(calls.detective, 1);
    assert.equal(calls.repair, 1);

    console.log("Test 2 PASSED: Successful repair after rejected review");
  }

  // Test 3: Inconclusive detective followed by successful repair
  {
    const { dependencies, calls } = createMockDependencies([approvedReview], [inconclusiveDetective, correctDetective]);

    const result = await generateApprovedCase("medium", { mode: "direct", maxRepairAttempts: 1 }, dependencies);

    assert.equal(result.repairAttempts, 1);
    assert.equal(calls.review, 2);
    assert.equal(calls.detective, 2);
    assert.equal(calls.repair, 1);

    console.log("Test 3 PASSED: Successful repair after inconclusive verdict");
  }

  // Test 4: Repair limit reached
  {
    const { dependencies, calls } = createMockDependencies([rejectedReview], []);

    await assert.rejects(() => generateApprovedCase("medium", { maxRepairAttempts: 2 }, dependencies), /Failed to approve case/);

    assert.equal(calls.review, 3);
    assert.equal(calls.repair, 2);
    assert.equal(calls.detective, 0);

    console.log("Test 4 PASSED: Maximum repair limit enforced");
  }

  // Test 5: Repairs disabled
  {
    const { dependencies, calls } = createMockDependencies([rejectedReview], []);

    await assert.rejects(() => generateApprovedCase("medium", { maxRepairAttempts: 0 }, dependencies), /Failed to approve case/);

    assert.equal(calls.review, 1);
    assert.equal(calls.repair, 0);
    assert.equal(calls.detective, 0);

    console.log("Test 5 PASSED: Repairs can be disabled");
  }

  console.log("\nAll case pipeline tests passed!");
}

testCasePipeline().catch((error) => {
  console.error("Case pipeline test failed:", error);

  process.exitCode = 1;
});

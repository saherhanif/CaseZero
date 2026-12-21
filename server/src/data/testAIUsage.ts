import assert from "node:assert/strict";

import { calculateAIUsageCost, recordAIUsage, getAIUsageSummary, printAIUsageSummary } from "../services/aiUsage.service";

function assertCost(actual: number | null, expected: number) {
  assert.notEqual(actual, null);

  assert.ok(Math.abs(actual! - expected) < 0.000000001, `Expected ${expected}, received ${actual}`);
}

// Test 1: GPT-4.1 mini with cached input
const miniUsage = {
  input_tokens: 1000,
  output_tokens: 500,
  total_tokens: 1500,
  input_tokens_details: {
    cached_tokens: 200
  }
};

const miniCost = calculateAIUsageCost("gpt-4.1-mini", miniUsage);

assertCost(miniCost, 0.00114);

console.log("Test 1 PASSED: GPT-4.1 mini cost calculation");

// Test 2: Actual usage from our previous Terra generation
const terraUsage = {
  input_tokens: 1288,
  output_tokens: 4183,
  total_tokens: 5471,

  input_tokens_details: {
    cached_tokens: 0,
    cache_write_tokens: 1285,

    cache_write_tokens_details: {
      ttl_30m_tokens: 1285,
      ttl_12h_tokens: 0
    }
  },

  output_tokens_details: {
    reasoning_tokens: 1549
  }
};

const terraCost = calculateAIUsageCost("gpt-6.1-terra", terraUsage);

assertCost(terraCost, 0.02252425);

console.log("Test 2 PASSED: GPT-6.1 Terra cost calculation");

// Test 3: Model snapshot support
assertCost(calculateAIUsageCost("gpt-4.1-mini-2025-04-14", miniUsage), 0.00114);

console.log("Test 3 PASSED: Model snapshot detection");

// Test 4: Unknown model handling
assert.equal(calculateAIUsageCost("unknown-model", miniUsage), null);

console.log("Test 4 PASSED: Unknown model handled");

// Test 5: Centralized aggregation
recordAIUsage("case-generation", "gpt-4.1-mini", miniUsage);
recordAIUsage("case-generation", "gpt-4.1-mini", miniUsage);
recordAIUsage("direct-generation", "gpt-6.1-terra", terraUsage);

const summary = getAIUsageSummary();

assert.equal(summary.totalRequests, 3);
assert.equal(summary.totalTokens, 8471);
assert.equal(summary.services.length, 2);

assertCost(summary.totalCost, 0.02480425);

console.log("Test 5 PASSED: Usage aggregation");

// Test 6: Missing usage information
recordAIUsage("case-review", "gpt-6.1-terra", undefined);

const updatedSummary = getAIUsageSummary();

assert.equal(updatedSummary.totalRequests, 4);
assert.equal(updatedSummary.unpricedRequests, 1);

console.log("Test 6 PASSED: Missing usage handled");

printAIUsageSummary();

console.log("\nAll AI usage tests passed!");

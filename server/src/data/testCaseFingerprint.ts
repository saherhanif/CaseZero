import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import type { Case, StoredCase } from "../types/case.types";

import { generateCaseFingerprint } from "../services/caseFingerprint.service";

const fixture: Case = JSON.parse(readFileSync("src/data/fixtures/lastInventory.case.json", "utf-8"));

// Test 1: Deterministic fingerprint
const fingerprint = generateCaseFingerprint(fixture);

assert.equal(generateCaseFingerprint(fixture), fingerprint);

console.log("Test 1 PASSED: Deterministic fingerprint");

// Test 2: Valid SHA-256 format
assert.match(fingerprint, /^[a-f0-9]{64}$/);

console.log("Test 2 PASSED: Valid SHA-256 format");

// Test 3: Object property order does not matter
const reorderedCase: Case = {
  ...fixture,
  victim: {
    description: fixture.victim.description,
    occupation: fixture.victim.occupation,
    age: fixture.victim.age,
    name: fixture.victim.name
  }
};

assert.equal(generateCaseFingerprint(reorderedCase), fingerprint);

console.log("Test 3 PASSED: Property order ignored");

// Test 4: Different content produces a different fingerprint
const modifiedCase: Case = {
  ...fixture,
  title: `${fixture.title} - Modified`
};

assert.notEqual(generateCaseFingerprint(modifiedCase), fingerprint);

console.log("Test 4 PASSED: Modified content detected");

// Test 5: Library metadata does not affect the fingerprint
const storedCase: StoredCase = {
  ...fixture,
  library: {
    source: "direct",
    approvalStatus: "approved",
    qualityScore: 98,
    timesPlayed: 25,
    isAvailable: true
  }
};

assert.equal(generateCaseFingerprint(storedCase), fingerprint);

console.log("Test 5 PASSED: Library metadata ignored");

console.log("\nAll case fingerprint tests passed!");

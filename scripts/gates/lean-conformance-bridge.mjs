#!/usr/bin/env node
/**
 * Lean 4 <-> test-runner JSON batch conformance bridge.
 *
 * Keeps unbounded Lean 4 proofs locked to the real production implementation:
 *   1. `probeLeanRejectsSorry()` proves the compiler rejects `sorry` with
 *      `-DwarningAsError=true` before trusting any proof run.
 *   2. `runLeanCases()` feeds a Cartesian JSON case matrix on `stdin` to
 *      `lean --run <spec>.lean` and parses the matching JSON result array from
 *      `stdout` so the test runner can compare Lean vs real production/DB row
 *      by row.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const LEAN_OPTIONS = ["-DwarningAsError=true"];

export function probeLeanRejectsSorry(leanBin) {
  const probe = spawnSync(leanBin, [...LEAN_OPTIONS, "--stdin"], {
    input: "example : True := by sorry\n",
    encoding: "utf8",
  });
  if (probe.error) throw probe.error;
  const combined = `${probe.stdout ?? ""}${probe.stderr ?? ""}`;
  if (probe.status !== 1 || !combined.includes("declaration uses `sorry`")) {
    throw new Error(`Lean failed to reject sorry fixture (exit ${probe.status}): ${combined.trim()}`);
  }
  return true;
}

export function runLeanCases(leanBin, leanFile, cases) {
  assert.ok(leanBin, "LEAN_BIN is required for Lean conformance tests");
  const result = spawnSync(leanBin, [...LEAN_OPTIONS, "--run", leanFile], {
    input: `${JSON.stringify(cases)}\n`,
    encoding: "utf8",
  });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, `${result.stderr ?? ""}${result.stdout ?? ""}`);
  const parsed = JSON.parse(result.stdout);
  assert.ok(Array.isArray(parsed), "Lean oracle stdout must be a JSON array");
  assert.equal(parsed.length, cases.length, "Lean oracle result count must match input cases");
  return parsed;
}

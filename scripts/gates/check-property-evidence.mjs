#!/usr/bin/env node
/**
 * Property-based testing (PBT) execution-proof verifier.
 *
 * Why this exists:
 * A property test command can exit 0 after selecting zero property suites,
 * running only fixed examples, or skipping every generated property. Each
 * property runner must emit proof of how many tests completed generated runs,
 * and this gate rejects `passed <= 0` or missing metadata.
 */
export function verifyPropertyExecution(records) {
  if (!Array.isArray(records) || records.length === 0) {
    return { ok: false, completed: 0, reason: "no property test modules reported" };
  }
  let completed = 0;
  const skippedOnly = [];
  for (const rec of records) {
    const file = rec?.file ?? "<unknown>";
    const count = Number.isInteger(rec?.completedPropertyRuns) ? rec.completedPropertyRuns : 0;
    if (count > 0) completed += count;
    else skippedOnly.push(file);
  }
  if (completed === 0) {
    return {
      ok: false,
      completed: 0,
      skippedOnly,
      reason: "zero generated property runs completed",
    };
  }
  return { ok: true, completed, skippedOnly, reason: null };
}

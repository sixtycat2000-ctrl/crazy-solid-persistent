#!/usr/bin/env node
/**
 * Multi-stack protected acceptance-contract weakening detector (Java, Go, Rust,
 * Node/TS, Python).
 *
 * Returns `{ blocking, warnings }`:
 *   - `blocking`: skip/disable markers, removed required tags, deleted core
 *     cases, downgraded packaged/native requirements, removed formal invariants.
 *   - `warnings`: net assertion-count reduction (surfaced for review rather than
 *     hard-blocking legitimate consolidation such as 3 weak asserts -> 1 exact
 *     deep-equality assert).
 *
 * Honest ceiling: diff-based regex heuristic; multi-line modifiers or aliased
 * helpers can evade it. Pair with code review and execution proofs.
 */
const DEFAULT_TEST_RE =
  /(?:\.(?:spec|test)\.[cm]?[jt]sx?|_test\.(?:go|py|rs)|(?:^|\/)test_[^/]+\.py|(?:Test|IT)\.java)$/;
const DEFAULT_FORMAL_RE = /(?:^|\/)(?:tests\/formal|formal|specs|tla)\/.+\.(?:tla|cfg|lean)$/;
const SKIP_MARKER_RE =
  /\b(?:test|it|describe)\.(?:skip|fixme|fail)\s*\(|@pytest\.mark\.skip\b|\bt\.Skip\s*\(|#\[ignore\b|@Disabled\b/;
const ASSERTION_RE =
  /\b(?:expect|assert|assertEquals|assertTrue|assertFalse|assertRaises|require\.|assert_eq!|assert!)\s*[.(]/g;

function parseJsonlById(lines) {
  const map = new Map();
  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed?.id) map.set(parsed.id, parsed);
    } catch {
      continue;
    }
  }
  return map;
}

export function detectDiffWeakening(
  file,
  diffText,
  {
    isProtected = false,
    coreCasesPath = "tests/catalog/core-cases.jsonl",
    testPattern = DEFAULT_TEST_RE,
    formalPattern = DEFAULT_FORMAL_RE,
  } = {},
) {
  const blocking = [];
  const warnings = [];
  if (!diffText) return { blocking, warnings };

  const added = [];
  const removed = [];
  for (const line of diffText.split(/\r?\n/)) {
    if (line.startsWith("+++") || line.startsWith("---")) continue;
    if (line.startsWith("+")) added.push(line.slice(1));
    else if (line.startsWith("-")) removed.push(line.slice(1));
  }

  if (testPattern.test(file)) {
    if (added.some((line) => SKIP_MARKER_RE.test(line))) {
      blocking.push("added skipped/disabled/ignored test marker");
    }
    if (isProtected) {
      const removedAssertions = removed.join("\n").match(ASSERTION_RE) ?? [];
      const addedAssertions = added.join("\n").match(ASSERTION_RE) ?? [];
      if (removedAssertions.length > addedAssertions.length) {
        warnings.push(
          `net assertion reduction (${removedAssertions.length} removed, ${addedAssertions.length} added) — confirm consolidation did not drop coverage`,
        );
      }
    }
  } else if (file === coreCasesPath) {
    const before = parseJsonlById(removed);
    const after = parseJsonlById(added);
    for (const id of before.keys()) {
      if (!after.has(id)) blocking.push(`removed core case: ${id}`);
    }
    for (const [id, prev] of before) {
      const next = after.get(id);
      if (!next) continue;
      if (prev.packaged && !next.packaged) blocking.push(`${id}: removed packaged requirement`);
      if (prev.requiredNativeFor?.length && !next.requiredNativeFor?.length) {
        blocking.push(`${id}: removed requiredNativeFor`);
      }
    }
  } else if (formalPattern.test(file)) {
    const declRe = /^\s*(?:INVARIANT|SPECIFICATION|PROPERTY|theorem|lemma)\b/;
    const removedProps = removed.filter((line) => declRe.test(line));
    const addedProps = added.filter((line) => declRe.test(line));
    if (removedProps.length > addedProps.length) {
      blocking.push("removed formal invariant/property declaration");
    }
  }

  return { blocking, warnings };
}

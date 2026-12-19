#!/usr/bin/env node
/**
 * Findings ledger validator (JSONL).
 *
 * Modes:
 *   - Default (`unique-immutable`, parallel-PR safe): valid JSON, unique
 *     `<PREFIX>-<3+ digits>` ID (supports `F-1000+`), controlled enums,
 *     evidence >= 20 chars, valid `surfaceId` FK for open (`filed`) rows.
 *   - `--sequential` (opt-in for single-coordinator sequential merges): also
 *     enforces one shared prefix and strictly gapless `001..N` sequence.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const VALID_CLASSES = new Set(["drift", "coverage-gap", "product-risk", "decision-needed"]);
const VALID_STATUSES = new Set(["fixed", "filed", "deferred"]);
const ID_PATTERN = /^([A-Z][A-Z0-9]*)-(\d{3,})$/;

export function readJsonl(filePath) {
  const lines = fs
    .readFileSync(filePath, "utf8")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));
  return lines.map((line, index) => {
    try {
      return { lineNo: index + 1, value: JSON.parse(line) };
    } catch (error) {
      return { lineNo: index + 1, parseError: error.message };
    }
  });
}

export function validateFindingsLedger(findingsPath, surfacesPath, { sequential = false } = {}) {
  const problems = [];
  const surfaces = readJsonl(surfacesPath);
  const surfaceIds = new Set();
  for (const row of surfaces) {
    if (row.parseError) problems.push(`surfaces line ${row.lineNo}: invalid JSON (${row.parseError})`);
    else if (typeof row.value?.id === "string" && row.value.id.trim()) surfaceIds.add(row.value.id);
  }
  if (surfaceIds.size === 0) problems.push("surfaces ledger defines no surface IDs");

  const rows = readJsonl(findingsPath);
  const seen = new Set();
  let prefix = null;
  let openCount = 0;
  let decisionCount = 0;

  for (const row of rows) {
    if (row.parseError) {
      problems.push(`findings line ${row.lineNo}: invalid JSON (${row.parseError})`);
      continue;
    }
    const r = row.value;
    const match = ID_PATTERN.exec(r?.id ?? "");
    if (!match) {
      problems.push(`findings line ${row.lineNo}: invalid id "${r?.id}"`);
    } else {
      prefix ??= match[1];
      if (sequential && match[1] !== prefix) {
        problems.push(`findings line ${row.lineNo}: mixed id prefix "${r.id}" (expected ${prefix}-NNN+)`);
      }
      if (seen.has(r.id)) problems.push(`findings line ${row.lineNo}: duplicate id "${r.id}"`);
      seen.add(r.id);
    }
    if (!r?.evidence || String(r.evidence).trim().length < 20) {
      problems.push(`findings line ${row.lineNo} (${r?.id ?? "?"}): missing or too-short evidence (<20 chars)`);
    }
    if (!VALID_CLASSES.has(r?.class)) problems.push(`findings line ${row.lineNo}: invalid class "${r?.class}"`);
    if (!VALID_STATUSES.has(r?.status)) problems.push(`findings line ${row.lineNo}: invalid status "${r?.status}"`);
    if (r?.needsDecision !== undefined && typeof r.needsDecision !== "boolean") {
      problems.push(`findings line ${row.lineNo}: needsDecision must be boolean`);
    }
    if (r?.status === "filed") {
      openCount += 1;
      if (r.needsDecision) decisionCount += 1;
      if (!r.surfaceId) problems.push(`findings line ${row.lineNo} (${r.id}): open finding missing surfaceId`);
    }
    if (r?.surfaceId && !surfaceIds.has(r.surfaceId)) {
      problems.push(`findings line ${row.lineNo} (${r.id}): unknown surfaceId "${r.surfaceId}"`);
    }
  }

  if (sequential && prefix) {
    for (let i = 1; i <= rows.length; i += 1) {
      const expected = `${prefix}-${String(i).padStart(3, "0")}`;
      if (!seen.has(expected)) problems.push(`sequence gap: ${expected} missing`);
    }
  }

  return { ok: problems.length === 0, total: rows.length, openCount, decisionCount, problems };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const sequential = args.includes("--sequential");
  const positional = args.filter((a) => !a.startsWith("--"));
  const [findingsPath = "tests/catalog/findings.jsonl", surfacesPath = "tests/catalog/surfaces.jsonl"] =
    positional;
  const res = validateFindingsLedger(findingsPath, surfacesPath, { sequential });
  if (!res.ok) {
    console.error(`[findings-ledger] FAIL (${res.problems.length}):`);
    for (const p of res.problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log(
    `[findings-ledger] OK (${sequential ? "sequential" : "unique-immutable"}) — ${res.total} rows (${res.openCount} open, ${res.decisionCount} needing decision)`,
  );
}

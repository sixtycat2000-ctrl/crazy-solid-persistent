#!/usr/bin/env node
/**
 * Benchmark isolation audit.
 *
 * Product code (including prompt segments and dev seed scripts compiled into
 * the runtime) must not "know the exam": no benchmark fixture URLs, case IDs,
 * `data-testid` values, or answer keys.
 *
 * Honest ceiling: semantic fitting (heuristics tuned to past failures on
 * specific benchmark pages) is invisible to any lexical scanner. Defend
 * against that with blind hold-out suites and comparative arms.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(?:[cm]?[jt]s|tsx|html|json)$/.test(entry.name)) out.push(full);
  }
  return out;
}

export function extractFixtureSignals(fixtureDirs) {
  const signals = new Set();
  for (const dir of fixtureDirs) {
    for (const file of walk(dir)) {
      const src = fs.readFileSync(file, "utf8");
      for (const m of src.matchAll(/data-testid=["'`]?([a-z0-9-]{4,})/g)) {
        if (!m[1].endsWith("-")) signals.add(`testid:${m[1]}`);
      }
      for (const m of src.matchAll(/"id"\s*:\s*"([a-z0-9-]{5,})"/g)) {
        signals.add(`case:${m[1]}`);
      }
      for (const m of src.matchAll(/"must_include"\s*:\s*\[([^\]]*)\]/g)) {
        for (const v of m[1].matchAll(/"([^"]{4,})"/g)) signals.add(`answer:${v[1]}`);
      }
    }
  }
  return [...signals];
}

export function auditIsolation({ srcDirs, fixtureDirs }) {
  const signals = extractFixtureSignals(fixtureDirs);
  const violations = [];
  const files = srcDirs.flatMap((d) => walk(d));

  for (const file of files) {
    const src = fs.readFileSync(file, "utf8");
    for (const signal of signals) {
      const needle = signal.slice(signal.indexOf(":") + 1);
      if (needle.length < 4) continue;
      const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(`(?<![A-Za-z0-9_-])${escaped}(?![A-Za-z0-9_-])`);
      if (re.test(src)) violations.push({ file, signal });
    }
  }
  return { ok: violations.length === 0, signalCount: signals.length, fileCount: files.length, violations };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const root = path.resolve(process.argv[2] ?? process.cwd());
  const res = auditIsolation({
    srcDirs: [path.join(root, "src")],
    fixtureDirs: [path.join(root, "tests", "benchmark-fixtures")],
  });
  console.log(`Isolation audit: ${res.signalCount} signals, ${res.fileCount} files scanned.`);
  if (!res.ok) {
    for (const v of res.violations) {
      console.error(`VIOLATION: ${path.relative(root, v.file)} contains fixture signal (${v.signal})`);
    }
    process.exit(1);
  }
}

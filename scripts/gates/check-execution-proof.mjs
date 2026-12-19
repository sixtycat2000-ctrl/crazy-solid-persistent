#!/usr/bin/env node
/**
 * Multi-stack execution-proof verifiers (Java, Go, Rust, Node/TS, Python).
 *
 * A passing exit code (0), existing test directory, or passing sibling suite
 * does NOT prove a selected target actually executed tests. Every selected
 * target must show >= 1 non-skipped/non-todo executed test case.
 */
import fs from "node:fs";
import path from "node:path";

const TEST_FILE_RE =
  /(?:\.(?:test|spec)\.[cm]?[jt]sx?|_test\.(?:go|py|rs)|(?:^|\/)test_[^/]+\.py|(?:Test|IT)\.java)$/;

function toPosixRelative(root, file) {
  const resolvedRoot = fs.existsSync(root) ? fs.realpathSync(root) : root;
  const resolvedFile = fs.existsSync(file) ? fs.realpathSync(file) : file;
  return path.relative(resolvedRoot, resolvedFile).split(path.sep).join("/");
}

function targetMatches(target, file) {
  const normalized = target.split(path.sep).join("/").replace(/\/$/, "");
  if (TEST_FILE_RE.test(normalized)) return file === normalized;
  return file === normalized || file.startsWith(`${normalized}/`);
}

export function verifyVitestExecution(report, targets, root) {
  const suites = report && Array.isArray(report.testResults) ? report.testResults : [];
  const executed = new Map();
  for (const suite of suites) {
    if (!suite?.name) continue;
    const rel = toPosixRelative(root, suite.name);
    let count = 0;
    for (const entry of suite.assertionResults ?? []) {
      if (entry.status === "passed" || entry.status === "failed") count += 1;
    }
    executed.set(rel, (executed.get(rel) ?? 0) + count);
  }
  const counts = targets.map((target) => {
    let total = 0;
    for (const [file, n] of executed) if (targetMatches(target, file)) total += n;
    return [target, total];
  });
  return { unverified: counts.filter(([, n]) => n === 0).map(([target]) => target), counts };
}

export function verifyJunitExecution(xml, targets, root) {
  const executed = new Map();
  if (typeof xml === "string") {
    const caseRe = /<testcase\b((?:[^"'<>]|"[^"]*"|'[^']*')*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g;
    for (const [, attrs, body = ""] of xml.matchAll(caseRe)) {
      if (/<(?:skipped|todo)\b/.test(body)) continue;
      const rawFile = attrs.match(/\bfile="([^"]*)"/)?.[1];
      const classname = attrs.match(/\bclassname="([^"]*)"/)?.[1];
      const key = rawFile
        ? (path.isAbsolute(rawFile) ? toPosixRelative(root, rawFile) : rawFile.split(path.sep).join("/"))
        : classname;
      if (!key) continue;
      executed.set(key, (executed.get(key) ?? 0) + 1);
    }
  }
  const counts = targets.map((target) => {
    const normalized = target.split(path.sep).join("/");
    let total = executed.get(normalized) ?? 0;
    if (total === 0) {
      for (const [key, n] of executed) {
        if (targetMatches(normalized, key)) total += n;
      }
    }
    return [target, total];
  });
  return { unverified: counts.filter(([, n]) => n === 0).map(([target]) => target), counts };
}

export function verifyGoTestJson(ndjson, packages) {
  const executed = new Map();
  for (const line of String(ndjson ?? "").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    let ev;
    try {
      ev = JSON.parse(trimmed);
    } catch {
      continue;
    }
    if (ev.Test && ev.Package && (ev.Action === "pass" || ev.Action === "fail")) {
      executed.set(ev.Package, (executed.get(ev.Package) ?? 0) + 1);
    }
  }
  const counts = packages.map((pkg) => [pkg, executed.get(pkg) ?? 0]);
  return { unverified: counts.filter(([, n]) => n === 0).map(([pkg]) => pkg), counts };
}

export function verifyCargoTestOutput(output) {
  const stripped = String(output ?? "").replace(/\x1b\[[0-9;]*m/g, "");
  let passed = 0;
  let failed = 0;
  for (const [, p, f] of stripped.matchAll(/^test result: (?:ok|FAILED)\. (\d+) passed; (\d+) failed;/gm)) {
    passed += Number(p);
    failed += Number(f);
  }
  return { ok: passed + failed > 0, passed, failed };
}

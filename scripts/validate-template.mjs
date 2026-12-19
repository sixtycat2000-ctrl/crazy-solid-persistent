#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..");

const VOLATILE_SKILL_STATE_RE =
  /violated by today's code|remain UNWIRED|\b\d+\s+rows at the \d{4}-\d{2}-\d{2}\b/i;
const LEAK_TOKENS = [
  "BrowserWindow",
  "ipcMain",
  "agentic-engineering-template",
  "crazy-solid-template",
  ...(process.env.TEMPLATE_LEAK_TOKENS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
];
const LOCAL_HOME_PATH_RE = /(?:\/Users\/|\/home\/|C:\\Users\\)(?!<)[A-Za-z0-9._-]+/;
const CJK_RE = /[\u4e00-\u9fff]/;
const REQUIRED_FEATURE_H2S = [
  "## Sub-features",
  "## How to get to it (user POV)",
  "## Driving it",
  "## Gotchas",
];

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

function toRel(full) {
  return path.relative(ROOT, full).split(path.sep).join("/");
}

function headingIds(markdown) {
  const withoutCode = markdown.replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, "");
  const ids = new Set();
  for (const [, title] of withoutCode.matchAll(/^#{1,6}[ \t]+(.+?)\s*#*$/gm)) {
    const base = title
      .toLowerCase()
      .trim()
      .replace(/[^\p{L}\p{N}_ -]/gu, "")
      .replace(/ /g, "-");
    let id = base;
    for (let suffix = 1; ids.has(id); suffix += 1) id = `${base}-${suffix}`;
    ids.add(id);
  }
  return ids;
}

function checkSkillFrontmatter(rel, text, expectedName, violations) {
  const fm = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!fm) {
    violations.push(`${rel}: missing YAML frontmatter`);
    return;
  }
  const nameMatch = fm[1].match(/^name:\s*([a-z0-9-]+)\s*$/m);
  if (!nameMatch) violations.push(`${rel}: frontmatter missing valid name`);
  else if (nameMatch[1] !== expectedName) {
    violations.push(`${rel}: frontmatter name "${nameMatch[1]}" !== expected "${expectedName}"`);
  }
  if (!/^description:\s*\S/m.test(fm[1])) {
    violations.push(`${rel}: frontmatter missing description`);
  }
  const volatile = text.match(VOLATILE_SKILL_STATE_RE);
  if (volatile) violations.push(`${rel}: volatile status claim "${volatile[0]}"`);
}

const files = walk(ROOT);
const relSet = new Set(files.map(toRel));
const violations = [];
const headingCache = new Map();

function getHeadings(relPath) {
  if (!headingCache.has(relPath)) {
    headingCache.set(relPath, headingIds(fs.readFileSync(path.join(ROOT, relPath), "utf8")));
  }
  return headingCache.get(relPath);
}

for (const full of files) {
  const rel = toRel(full);
  const text = fs.readFileSync(full, "utf8");

  if (rel !== "scripts/validate-template.mjs") {
    const lower = text.toLowerCase();
    for (const token of LEAK_TOKENS) {
      if (lower.includes(token.toLowerCase())) {
        violations.push(`${rel}: contains source-project token "${token}"`);
      }
    }
    if (LOCAL_HOME_PATH_RE.test(text)) {
      violations.push(`${rel}: contains hardcoded local home path`);
    }
    if (CJK_RE.test(text)) {
      violations.push(`${rel}: non-English CJK text detected (entire repo must be pure English)`);
    }
  }

  if (rel.endsWith(".md")) {
    const stripped = text.replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, "");
    for (const [, target] of stripped.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
      if (/^[a-z][a-z\d+.-]*:/i.test(target)) continue;
      const [bare, anchor] = target.split("#");
      if (rel === "templates/AGENTS.minimal.md" && bare.startsWith(".agents/")) continue;
      const resolved = bare ? path.resolve(ROOT, path.dirname(rel), bare) : path.join(ROOT, rel);
      const targetRel = path.relative(ROOT, resolved).split(path.sep).join("/");
      if (targetRel.startsWith("../")) {
        violations.push(`${rel}: link escapes repository (${target})`);
        continue;
      }
      if (!fs.existsSync(resolved)) {
        violations.push(`${rel}: broken relative link (${target})`);
        continue;
      }
      if (anchor && targetRel.endsWith(".md") && !getHeadings(targetRel).has(anchor)) {
        violations.push(`${rel}: missing heading anchor (${target})`);
      }
    }

    if (rel === "SKILL.md") {
      checkSkillFrontmatter(rel, text, "crazy-solid-persistent", violations);
    }
    const packSkill = rel.match(/^skills-pack\/([^/]+)\/SKILL\.md$/);
    if (packSkill) {
      checkSkillFrontmatter(rel, text, packSkill[1], violations);
    }
    if (rel === "skills-pack/verify/features/_template.md") {
      const h2s = text
        .split(/\r?\n/)
        .filter((line) => line.startsWith("## "))
        .map((line) => line.trim());
      if (JSON.stringify(h2s) !== JSON.stringify(REQUIRED_FEATURE_H2S)) {
        violations.push(`${rel}: feature template H2s must equal [${REQUIRED_FEATURE_H2S.join(", ")}]`);
      }
    }
  }

  if (rel.endsWith(".json")) {
    try {
      JSON.parse(text);
    } catch (error) {
      violations.push(`${rel}: invalid JSON (${error.message})`);
    }
  }

  if (rel.endsWith(".jsonl")) {
    const lines = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#"));
    if (lines.length === 0) violations.push(`${rel}: JSONL example is empty`);
    lines.forEach((line, index) => {
      try {
        JSON.parse(line);
      } catch (error) {
        violations.push(`${rel}:${index + 1}: invalid JSONL (${error.message})`);
      }
    });
  }

  if (rel.endsWith(".mjs")) {
    const check = spawnSync(process.execPath, ["--check", full], { encoding: "utf8" });
    if (check.status !== 0) {
      violations.push(`${rel}: syntax check failed (${check.stderr.trim()})`);
    }
  }
}

const masterSkill = fs.readFileSync(path.join(ROOT, "SKILL.md"), "utf8");
if (!masterSkill.includes("G00-G21") || !masterSkill.includes("profiles/four-stacks.md")) {
  violations.push("SKILL.md: must cover G00-G21 and link profiles/four-stacks.md");
}
const goalFiles = files
  .map(toRel)
  .filter((rel) => /^goals\/G\d{2}-.+\.md$/.test(rel));
const goalsCombined = [
  masterSkill,
  ...goalFiles.map((rel) => fs.readFileSync(path.join(ROOT, rel), "utf8")),
].join("\n");

for (const rel of relSet) {
  if (rel.startsWith("profiles/") && !masterSkill.includes(rel)) {
    violations.push(`${rel}: orphan profile not linked from SKILL.md`);
  }
}

for (const rel of goalFiles) {
  if (!masterSkill.includes(rel)) {
    violations.push(`${rel}: orphan goal not linked from SKILL.md`);
  }
  const body = fs.readFileSync(path.join(ROOT, rel), "utf8");
  const expectedId = path.posix.basename(rel).slice(0, 3);
  if (!body.startsWith(`# ${expectedId} `)) {
    violations.push(`${rel}: heading must start with "# ${expectedId} " to match filename`);
  }
  if (!body.includes("## Execute") || !body.includes("## Done Criteria")) {
    violations.push(`${rel}: goal must define both '## Execute' and '## Done Criteria'`);
  }
}

for (const rel of relSet) {
  if (rel.startsWith("goals/") && !/^goals\/G\d{2}-.+\.md$/.test(rel)) {
    violations.push(`${rel}: unexpected filename format in goals/ (expected Gxx-<slug>.md)`);
  }
  const sk = rel.match(/^skills-pack\/([^/]+)\/SKILL\.md$/);
  if (sk && !goalsCombined.includes(sk[1])) {
    violations.push(`${rel}: orphan pack skill not referenced in SKILL.md or goals/`);
  }
  if (rel.startsWith("scripts/gates/") && !goalsCombined.includes(path.posix.basename(rel))) {
    violations.push(`${rel}: orphan gate script not referenced in SKILL.md or goals/`);
  }
  if (rel.startsWith("formal-examples/") && !goalsCombined.includes(path.posix.basename(rel))) {
    violations.push(`${rel}: orphan formal example not referenced in SKILL.md or goals/`);
  }
  if (rel.startsWith("templates/") && !goalsCombined.includes(path.posix.basename(rel))) {
    const isCatalog = rel.startsWith("templates/catalog/") && goalsCombined.includes("templates/catalog/");
    if (!isCatalog) {
      violations.push(`${rel}: orphan template not referenced in SKILL.md or goals/`);
    }
  }
}

if (violations.length > 0) {
  console.error(`[validate-template] FAIL (${violations.length}):`);
  for (const v of violations) console.error(`  - ${v}`);
  process.exit(1);
}

console.log(
  `[validate-template] OK — ${files.length} files checked (links, frontmatter, JSON/JSONL, syntax, orphan audit, leak guard).`,
);

#!/usr/bin/env node
/**
 * Generic two-sided shrink-only ratchet engine.
 *
 * Why two-sided?
 * A one-sided allowlist lets teams add entries casually AND lets fixed files
 * linger forever in the allowlist — silently re-authorizing a future regression
 * under the same path. Enforcing BOTH directions guarantees debt only shrinks:
 *   1. Additions / count increases beyond allowlist FAIL.
 *   2. Shrunk counts / removed files still listed in allowlist ALSO FAIL
 *      until pruned in the same commit.
 *   3. Empty allowlist with zero findings is the healthy terminal state.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export function evaluateRatchet(currentCounts, recordedCounts) {
  const additions = [];
  const growths = [];
  const shrinks = [];

  for (const [key, count] of Object.entries(currentCounts).sort(([a], [b]) => a.localeCompare(b))) {
    if (count <= 0) continue;
    const allowed = recordedCounts[key];
    if (allowed === undefined) additions.push({ key, count });
    else if (count > allowed) growths.push({ key, recorded: allowed, found: count });
    else if (count < allowed) shrinks.push({ key, recorded: allowed, found: count });
  }

  for (const [key, allowed] of Object.entries(recordedCounts).sort(([a], [b]) => a.localeCompare(b))) {
    if (!(key in currentCounts) || currentCounts[key] <= 0) {
      shrinks.push({ key, recorded: allowed, found: 0 });
    }
  }

  return { ok: additions.length === 0 && growths.length === 0 && shrinks.length === 0, additions, growths, shrinks };
}

export function regenerateAllowlist(currentCounts, recordedCounts, { bootstrap = false } = {}) {
  const next = {};
  const refused = [];

  for (const [key, count] of Object.entries(currentCounts).sort(([a], [b]) => a.localeCompare(b))) {
    if (count <= 0) continue;
    if (!bootstrap) {
      const allowed = recordedCounts[key];
      if (allowed === undefined) refused.push(`new entry refused: ${key} (${count})`);
      else if (count > allowed) refused.push(`growth refused: ${key} (${allowed} -> ${count})`);
    }
    next[key] = count;
  }

  if (refused.length > 0) return { ok: false, refused, next: null };
  return { ok: true, refused: [], next };
}

export function evaluateFileSetRatchet(currentFiles, snapshotFiles) {
  const currentSet = new Set(currentFiles);
  const snapshotSet = new Set(snapshotFiles);
  const additions = [...currentSet].filter((f) => !snapshotSet.has(f)).sort();
  const stale = [...snapshotSet].filter((f) => !currentSet.has(f)).sort();
  return { ok: additions.length === 0 && stale.length === 0, additions, stale };
}

function loadJson(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const currentPath = args.find((a) => !a.startsWith("--"));
  const allowlistPath = args.filter((a) => !a.startsWith("--"))[1];
  if (!currentPath || !allowlistPath) {
    console.error("Usage: node check-ratchet-pattern.mjs <current.json> <allowlist.json> [--bootstrap|--regenerate]");
    process.exit(2);
  }
  const current = loadJson(currentPath, {});
  const allowlist = loadJson(allowlistPath, { files: {} });
  const recorded = allowlist.files ?? {};
  if (args.includes("--bootstrap") || args.includes("--regenerate")) {
    const res = regenerateAllowlist(current, recorded, { bootstrap: args.includes("--bootstrap") });
    if (!res.ok) {
      console.error(`Refused shrink-only refresh:\n${res.refused.map((r) => `  - ${r}`).join("\n")}`);
      process.exit(1);
    }
    fs.writeFileSync(allowlistPath, `${JSON.stringify({ files: res.next }, null, 2)}\n`);
    console.log(`Updated ${allowlistPath} (${Object.keys(res.next).length} entries).`);
  } else {
    const res = evaluateRatchet(current, recorded);
    if (!res.ok) {
      for (const a of res.additions) console.error(`ADDITION: ${a.key} (${a.count})`);
      for (const g of res.growths) console.error(`GROWTH: ${g.key} (${g.recorded} -> ${g.found})`);
      for (const s of res.shrinks) console.error(`STALE: ${s.key} (${s.recorded} -> ${s.found}); prune allowlist`);
      process.exit(1);
    }
    console.log("Ratchet check passed.");
  }
}

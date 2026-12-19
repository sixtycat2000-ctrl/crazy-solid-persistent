#!/usr/bin/env node
/**
 * Configurable feature-per-folder cross-unit import edge ratchet
 * (two-sided shrink-only).
 *
 * Works across Java, Go, Rust, Node/TS, and Python by supplying a repo-native
 * `unitResolver(repoPath) -> { layer, unit } | null` instead of hardcoding one
 * directory layout.
 *
 *   - Any new `"unitA -> unitB"` coupling pair not in the snapshot FAILS.
 *   - Any frozen pair whose last live import disappeared ALSO FAILS until
 *     pruned in the same commit.
 *   - Snapshot entries must be sorted, unique, and formatted `"from -> to"`.
 */
export const UNIT_RESOLVER_PRESETS = Object.freeze({
  "generic-src"(repoPath) {
    const [root, layer, first, second] = repoPath.replaceAll("\\", "/").split("/");
    if (root !== "src" || !layer || !first) return null;
    return { layer, unit: second ? first : `${layer}-root` };
  },
  "go-internal"(repoPath) {
    const [first, second, third] = repoPath.replaceAll("\\", "/").split("/");
    if (first === "internal" && second) return { layer: "internal", unit: third ? second : "internal-root" };
    if (first === "cmd" && second) return { layer: "cmd", unit: second };
    return null;
  },
  "rust-crates"(repoPath) {
    const [first, crate] = repoPath.replaceAll("\\", "/").split("/");
    if (first === "crates" && crate) return { layer: "workspace", unit: crate };
    return null;
  },
  "python-app"(repoPath) {
    const [root, pkg, feature] = repoPath.replaceAll("\\", "/").split("/");
    if ((root === "src" || root === "app") && pkg) {
      return { layer: root, unit: feature ? pkg : `${root}-root` };
    }
    return null;
  },
  "monorepo-packages"(repoPath) {
    const [group, pkg] = repoPath.replaceAll("\\", "/").split("/");
    if ((group === "apps" || group === "packages") && pkg) {
      return { layer: "workspace", unit: `${group}/${pkg}` };
    }
    return null;
  },
});

export function evaluateUnitEdges(layer, importPairs, snapshot, unitResolver = UNIT_RESOLVER_PRESETS["generic-src"]) {
  const formatErrors = [];
  const sortedUnique = [...new Set(snapshot)].sort();
  if (JSON.stringify(snapshot) !== JSON.stringify(sortedUnique)) {
    formatErrors.push(`${layer}: edge snapshot must be sorted and unique`);
  }
  for (const entry of snapshot) {
    const parts = entry.split(" -> ");
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      formatErrors.push(`${layer}: malformed snapshot entry "${entry}" (expected "from -> to")`);
    }
  }

  const live = new Set();
  for (const { from, to } of importPairs) {
    const fromUnit = unitResolver(from);
    const toUnit = unitResolver(to);
    if (!fromUnit || !toUnit) continue;
    if (fromUnit.layer !== layer || toUnit.layer !== layer) continue;
    if (fromUnit.unit === toUnit.unit) continue;
    live.add(`${fromUnit.unit} -> ${toUnit.unit}`);
  }

  const allowed = new Set(snapshot);
  const additions = [...live].filter((edge) => !allowed.has(edge)).sort();
  const stale = snapshot.filter((edge) => !live.has(edge)).sort();
  const ok = formatErrors.length === 0 && additions.length === 0 && stale.length === 0;
  return { ok, formatErrors, additions, stale, liveCount: live.size };
}

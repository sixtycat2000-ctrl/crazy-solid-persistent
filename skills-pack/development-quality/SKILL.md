---
name: development-quality
description: >-
  First-principles quality audit, 3-table state-model ablation, cross-layer/cross-OS boundary
  checks, and independent adversarial diff review.
---

# Development Quality
## 1. Control Hierarchy
1. **Eliminate/Ablate**: delete dup state, dual-writes, guessing caches -> 1 source + pure selectors.
2. **Poka-Yoke**: types, tagged unions, enums, monotonic seqs, fail-closed startup/pkg checks.
3. **Deterministic Gate**: unit/conformance/corpus tests, shrink-only AST/edge ratchets, formal/BFS/PBT.
4. **Prose (last)**: heuristics only; delete once (1)-(3) enforces it.
## 2. Three-Table State Audit (read source)
1. **Missing**: absent branches (queued/steer resend, rewrite, mid-op switch, concurrent writers, stream gap, unmount/restart).
2. **Implicit**: module mutable maps/sets/globals, UI state/refs, closures, timers, memory-vs-DB mirrors.
3. **Ablation** (rank by entropy cut): parallel contexts -> 1 kernel + ID store + `origin`; mirrors (`phase`/`pendingKind`/`status`) -> selectors; guesses/tombstones -> `origin`/server `seq`.
## 3. Boundaries ([`failure-signatures.md`](references/failure-signatures.md))
- Core/Shell: 0 UI/shell runtime imports in core, 0 dual-writes. Four-state: idle, single, concurrent, reclaim.
- Parity: packaged flags, hidden-window throttle, Unicode FFI/surrogates, IPC drain grace, HTTP/1.1 6-socket cap vs OS CA/proxy.
- Hermetic: never touch real profile; block test metadata in prod. Redaction: idempotent, 100% recall, exempt ISO/UUID/paths.
## 4. Proof & Sign-Off
1. Pure kernel + deterministic checks (prod+test types, 0-warn lint, ratchets). 2. Concurrency/state: PBT, BFS, permutations, TLA+/Lean (`verify-formal`). 3. UI/pkg/perf: real E2E, matching-OS pkg, alternating bench. 4. **Adversarial Audit**: independent read-only review of full `git diff` (hydration, races, leaks, fake-green, OS gaps) -> fix & re-verify.

---
name: verify-formal
description: >-
  Run or design TLA+/TLC, Lean 4 JSON conformance + kernel liveness, bounded BFS exploration, and
  async schedule permutations for high-risk state transitions.
---

# Formal Verification & Explore
Escalate when transitions can **lose data, strand work, or admit two owners**:
1. **Pure input law** -> PBT (indep. oracle, seed, runs `>0`).
2. **Lifecycle/finite race** -> BFS on **real sync prod fn** (`structuredClone`, bool inv, `required*`, `auditKey: true`, `replayPath`).
3. **Mutable DB** -> `SAVEPOINT` replay (fresh service/path; DB ONLY, not globals/files/net/promises).
4. **1-4 `await`/lock events** -> permutations (`<=24` orders) + race tool (`go test -race`, `loom`, `jcstress`).
5. **Cross-process/unbounded** -> **TLA+/TLC** (guard `CONSTANTS`, `-coverage 1`, 1-guard-off neg `.cfg`s) + **Lean 4** (`-DwarningAsError=true`, `sorry` probe, JSON oracle vs prod, AST **kernel liveness**).
## Verdicts
Only `PASS` verifies. `VIOLATION` -> triage; `INCOMPLETE`/`ERROR` -> **FAIL**; missing tool -> `NOT VERIFIED`/`BLOCKED`. Neg `.cfg` & `sorry` must bite first. Replay counterexample in prod test before blaming **code** vs **model**; record abstraction limits.

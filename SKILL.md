---
name: crazy-solid-persistent
description: >-
  Zero-tolerance, first-principles multi-goal engineering engine (G00-G21) for Java, Go, Rust,
  Node/TS, and Python. Enforces agent behavior via fast deterministic tooling over prose. Trigger:
  "crazy-solid", "harden repo", "run goal Gxx", "setup repo rules".
---

# crazy-solid-persistent

Agent-only zero-tolerance spec for `G00-G21` (slop tests, legacy stacks, ADRs, drifting docs, body comments, unsafe suppressions, unverified claims). Stacks: [`profiles/five-stacks.md`](profiles/five-stacks.md).

## Modes

- `all`: `G00`, then every `TRIGGERED`/`DEBT` goal matching Tier `S/M/L` in DAG order.
- `<Gxx[,Gyy]>`: scoped `G00`, then named goals (check deps).
- `scan`: `G00` only -> Goal Board.
- `greenfield`: `0/0` empty allowlists from line 1.

## Hard Rules

1. **Auth**: no push/publish/tag/deploy/paid API/delete user data/touch real profiles without approval.
2. **Fast stack**: `npm/yarn->pnpm`, `ESLint+Prettier->oxlint+oxfmt`, `Jest->Vitest`, `pip/black/flake8/isort->uv+ruff` in 1 wave. Don't `git mv` existing layers just to rename.
3. **Dirty tree**: log pre-existing edits in `G00`; never touch/revert.
4. **1 Goal = 1 commit/unit**.
5. **Shrink-only ratchet** (if staged): `current-recorded` FAIL, `recorded-current` FAIL, `--regenerate` refuses growth; cap loops via `FROZEN (N->M)`.
6. **Dep fail**: upstream `FAIL|BLOCKED` => downstream `BLOCKED (upstream <Gxx>)`.
7. **CI parity**: mirror `check` in hosted CI (unbypassable); hooks = fast feedback; monorepos fan out w/ per-pkg/lang proof.
8. **Code=Golden (0 ADRs)**: types/schemas/tests/queries/git; delete settled plans & ADRs; API docs only if `isPublicLibrary`.
9. **Red-or-Delete**: delete always-green slop tests on sight.
10. **Status**: `DONE (0/0)|FROZEN (N->M)|REJECTED (evid)|BLOCKED (tool/host/auth/upstream)|N/A`.
11. **Context**: load only active `goals/Gxx-*.md` (+ `profiles/five-stacks.md`).

## 9-Step Loop
1. **Measure** (native tools, no regex) -> 2. **PremiseCheck** (`REJECTED` if false) -> 3. **Contract** (code/type/schema/test) -> 4. **RedProbe** (violator MUST fail) -> 5. **Clean** (ablate, root fix, 1-wave migrate or freeze) -> 6. **LockTests** (Red-or-Delete, lowest boundary, indep. oracle) -> 7. **EncodeGate** (wire `check`+CI, red+green) -> 8. **DeleteProse** (prose/ADRs/plans) -> 9. **Audit** (read-only diff: hydration/races/leaks/fake-green/OS/prose -> fix -> rerun -> commit -> ledger).

## Goals

- Profile: [`five-stacks.md`](profiles/five-stacks.md)
- W0: [G00](goals/G00-repo-probe.md)
- W1: [G01](goals/G01-toolchain-and-strict-types.md) · [G02](goals/G02-code-as-golden-source.md) · [G03](goals/G03-no-comments.md) · [G04](goals/G04-feature-per-folder-and-graph.md)
- W2: [G05](goals/G05-single-authority-and-state-model.md) · [G06](goals/G06-observability-and-logs.md) · [G07](goals/G07-secret-redaction.md) · [G08](goals/G08-persistence-and-recovery.md)
- W3: [G09](goals/G09-test-matrix-and-intel.md) · [G10](goals/G10-anti-fake-green-proof.md) · [G11](goals/G11-test-cleanup-and-fault-injection.md)
- W4: [G12](goals/G12-pbt.md) · [G13](goals/G13-bfs-explore-and-schedules.md) · [G14](goals/G14-tla-lean-sync.md)
- W5: [G15](goals/G15-prompt-cache.md) · [G16](goals/G16-composable-cli.md) · [G17](goals/G17-eval-isolation-and-replay.md) · [G18](goals/G18-async-tasks-and-subagents.md) · [G19](goals/G19-ui-packaging-cross-os.md)
- W6: [G20](goals/G20-dependency-and-security.md) · [G21](goals/G21-meta-skills-and-ongoing-loop.md)

## Persistent Ledger (`.harden/goal-ledger.json`, gitignored)

Write after `G00`, update atomically per Goal: `{"mode":"","tier":"","stacks":[],"goals":{"G01":{"status":"","commit":"","baseline":"","after":"","gate":"","proof":""}}}`.
On resume: skip `DONE|FROZEN|REJECTED|N/A`; run first `IN_PROGRESS|PENDING` with satisfied deps; re-verify prior gates at closeout; delete `.harden/` when done.

## Report

Table: `Goal | Tier/Mode | Status | Commit | Before->After | Gate | Red/Green | Open/Blocked` · Allowlists (`path|count`) · Audit (`fixed|open`) · `NOT VERIFIED`.

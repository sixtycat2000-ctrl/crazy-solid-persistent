# G13 — BFS State-Space Explore & Async Schedules
Depends: `G05` | Trigger: interactive lifecycles/reducers, multi-context tabs/sessions, leases, permission queues, archive/delete, `await`/lock races | Ref: [`scripts/gates/explore-states.mjs`](../scripts/gates/explore-states.mjs), [`scripts/gates/sqlite-replay.mjs`](../scripts/gates/sqlite-replay.mjs), [`scripts/gates/schedule-permutations.mjs`](../scripts/gates/schedule-permutations.mjs), [`profiles/five-stacks.md`](../profiles/five-stacks.md).
## Execute
1. **Measure & RedProbe**: list stateful kernels/DB services where interleavings (cancel/resume/switch/reclaim/delete/late reply) lose data, strand work, or double-own. Drive the **real sync prod transition** (never a copy) with independent invariants. Prove `VIOLATION` + shortest trace on real/injected bug; `INCOMPLETE`/`ERROR` never pass.
2. **Models & Races**:
   - **Pure sync** (`explore-states.mjs`): `structuredClone`, reject Promises (`synchronous()`), strict bool invariants, explicit `maxDepth`/`maxStates`/`maxTransitions`, `requiredActions`/`requiredSequences`/`requiredConditions` (`maxDepth>0 && transitions===0` => `INCOMPLETE`), omit `key` unless sound (`auditKey: true` on small keyed models), save `VIOLATION` as `replayPath(model, actions)`.
   - **Mutable DB** (`sqlite-replay.mjs`): migrated DB, `SAVEPOINT exploration_branch` -> sync replay -> `ROLLBACK TO; RELEASE` in `finally`; fresh service/path. Rolls back DB ONLY (not globals/files/net/promises).
   - **Races**: stack tool (`go test -race ./...`, `loom`/`shuttle`/`miri`, `jcstress`, `fc.schedulerFor`, `asyncio`) + `schedule-permutations.mjs` (1-4 events, `<=24` orders around check-then-act `await`, with healthy control).
3. **Gate & Ceiling**: register under target's `explorations` + `explorationHelpers`; wire in `check`/CI; delete edge-case prose. Ceiling: declared bounds, finite actors, sync transitions only.
## Done Criteria
- `DONE`: `PASS` on all models (`auditKey: true` if keyed), `VIOLATION`/`INCOMPLETE`/`ERROR`/unsafe-key probes + race checker green, registered.

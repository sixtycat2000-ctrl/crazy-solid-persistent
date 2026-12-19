# G09 — Test Matrix, Catalogs & `test:intel`
Depends: `G02`, `G05` | Tier `M`/`L` (`prodFiles > 10` or `testFiles >= 10`) | Matrix: `L0` static, `L1` unit/comp, `L2` fixture shot, `L3` pixel diff, `L4` live trajectory, `L5` alternating perf, `L6` pkg/deployed x `F/V/P/S` (never infer `L6`/Windows/assertion adequacy from dev/macOS/coverage).
## Execute
1. **Measure & RedProbe**: list unmapped dirs, orphan tests/recipes/PBT, overlapping test projects, compiled-artifact tests missing static imports, findings in Markdown. Prove unmapped test, dupe ID, or bad `surfaceId` passes today.
2. **Clean**: seed `tests/catalog/{surfaces,core-cases,findings}.jsonl` from `templates/catalog/`. Wire [`scripts/gates/check-findings-ledger.mjs`](../scripts/gates/check-findings-ledger.mjs): default **`unique-immutable`** (parallel-PR safe: `<PREFIX>-<3+ digits>` e.g. `F-1000+`, 0 dupes, controlled enums, `evidence >= 20` chars, `filed` FK `surfaceId`); opt-in **`--sequential`** (gapless `001..N`).
3. **Tooling**: wire **`test:intel`** (`inventory` w/ separate unit/UI/subprocess/native cov, `surfaces`/`gaps`, `reachability --check-core`, `audit`, `coverage`/`coverage-repeat`); enforce **1 project/test** via native query (Vitest `globTestSpecifications()`, pytest `--collect-only`, `go list`, `cargo test -- --list`, Maven/Gradle sets) + compiled-artifact routes; wire **`check:loop`** orphan auditor (0 orphan PBT; core journeys mapped).
4. **Gate**: wire `check:findings-ledger`, `check:test-understanding`, `check:test-projects`, `check:loop` in `check`/CI; delete snapshot Markdown. Reject: Tier `S` (`<10` tests) -> `N/A`.
## Done Criteria
- `DONE`: catalog/understanding/project/loop + `test:intel` green + red/green probes (dupe ID, bad FK, unmatched test, orphan).

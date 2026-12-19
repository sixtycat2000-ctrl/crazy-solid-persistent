# G12 — Property-Based Testing (PBT)
Depends: `G05` | Trigger: parsers, codecs, framing, byte streams, sort/merge laws, path containment, quota/usage math, redaction, policy rules | Ref: [`profiles/five-stacks.md`](../profiles/five-stacks.md).
## Execute
1. **Measure & Contract**: list broad-input modules guarded only by happy paths; define invariant, bounded domain, **independent oracle** (never mirror prod code).
2. **RedProbe**: confirm [`scripts/gates/check-property-evidence.mjs`](../scripts/gates/check-property-evidence.mjs) fails on `[]` and `completedPropertyRuns: 0` (blocks zero-run / fixed-example / all-skipped fake greens).
3. **Lock & Gate**: replayable project seed (env override) + run count (e.g. `200`). Adversarial generators: `\n`, `\r\n`, `\u2028`, `\u2029`, CJK, 4-byte emoji, empty/max bounds, dup names/timestamps, arbitrary chunk splits, double `flush()`. Verify `>0` runs (`fast-check` metadata, `proptest-regressions`, Hypothesis stats/derandomize, `jqwik` tries, `rapid` draws). Register in `surfaces.jsonl` `propertyTests`; save shrunk counterexamples as deterministic regressions. Wire in `check`/`check:local`; delete hand-enumerated prose. Reject: thin CRUD glue -> `N/A`.
## Done Criteria
- `DONE`: every law has PBT + independent oracle + seed + `>0` run proof + catalog link + negative reporter probe green.

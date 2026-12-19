# G17 — Eval Isolation & Offline Replay
Depends: `G15` (if LLM) or `G09` | Trigger: LLM calls, eval harnesses, benchmark fixtures | Ref: [`scripts/gates/check-benchmark-isolation.mjs`](../scripts/gates/check-benchmark-isolation.mjs).
## Execute
1. **Measure & RedProbe**: list eval fixtures, prompt segments, seeds, paid live tests. Plant fixture `must_include` string in prod source -> gate exits non-zero; prefix-neighbor identifier passes.
2. **Clean & Gate**: scan ALL compiled runtime code (incl. prompt segments & seeds) for fixture URLs, IDs, answer keys, distinctive entities. Enforce blind hold-out split (ceiling: lexical scan misses semantic overfitting). Add offline loopback HTTP replay from recorded streams (preserve text, tool calls, token counts; substitute temp paths/markers). Gate paid tests behind opt-in `@real-provider` (**0 paid calls in `check`/CI**). Add readiness check + `--strict` scoreboard where external benchmarks exist.
## Done Criteria
- `DONE`: 0 fixture leaks, blind split, offline replay default, live provider opt-in only.

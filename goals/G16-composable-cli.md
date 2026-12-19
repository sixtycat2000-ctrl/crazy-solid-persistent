# G16 — Composable CLI Agent Capability
Depends: `G05` | Trigger: builds CLI or agent tool capabilities | Install: [`cli-agent-capability`](../skills-pack/cli-agent-capability/SKILL.md) (routing matrix, contract & exit codes live there).
## Execute
1. **Measure**: inventory native tools, wrappers, external CLIs, dup CRUD skills, retry/error semantics.
2. **Migrate**: apply `cli-agent-capability/SKILL.md` — single contract registry (`list`==`describe`==policy==exec), managed passthrough for app-state external CLIs (verbatim `argv`/`stdout`/exit + receipt on `stderr`), chainable IDs/`revision`/`[]`/`--json`/`--json-envelope`/`--jsonl`, retry classes (`idempotent|idempotency_key|non_idempotent|reversible_write`), exit codes `0..5`. Migrate callers/docs/skills in 1 wave; delete legacy wrappers.
3. **Lock & Gate**: loopback real-CLI test (chain, auth `3`, idempotency single-effect, stale revision, crash recovery); compare same task before/after (accuracy, turns, tokens, latency); wire contract + parity tests in `check`.
## Done Criteria
- `DONE`: single registry + exits `0..5` + idempotency/undo verified + wrappers deleted + `cli-agent-capability` installed.

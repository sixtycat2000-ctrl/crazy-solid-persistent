# G06 — Observability & Structured Operational Logs
Depends: `G04` | Tier `M`/`L` service, daemon, desktop, CLI, worker | Ref: [`profiles/five-stacks.md`](../profiles/five-stacks.md).
## Execute
1. **Measure & RedProbe**: list loggers, retired sinks, bare prints in **prod core** (excl. CLI UX stdout, scripts, tests, crash bootstrap): Java `System.out`/`err`/`printStackTrace`, Go `fmt`/`log.Print*`, Rust `println!`/`eprintln!`/`dbg!`, Node `console.*` (incl. `?? console`), Python `print()`. Prove bare print + unregistered INFO event pass today.
2. **Clean & Gate**: 1 JSON/JSONL logger (timestamp, level, controlled `event`, `traceId`/`sessionId`, redacted summary); **observational-only** (logger errors never break caller or semantics); derive `DEFAULT_INFO_EVENTS`/enum directly from schema (no dup lists); allowlist only crash/smoke/CLI stdout; client dev facade with explicit failure disposition; delete retired sinks & assert absent; add 1 log-timeline inspector reporting first failing boundary. Test unregistered event, bare print, write-error safety, real JSONL parse. Wire `check:operational-logs` in `check`/CI; delete prose. Reject: zero-log pure lib -> `N/A`.
## Done Criteria
- `DONE (0/0)` or `FROZEN (N->M)` + schema-derived catalog + red/green probes passed.

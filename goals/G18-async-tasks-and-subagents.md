# G18 — Async Tasks, Subagents & Process Ownership
Depends: `G08` | Trigger: detached shells, monitors, durable queues, worker pools, subagents, daemons.
## Execute
1. **7 Mandatory Contracts**:
   - **7 states**: `queued|running|waiting_for_permission|completed|failed|stopped|lost`; startup/restore marks active rows `lost` (never auto-replay; `lost` cannot resume).
   - **`executionId` fencing**: every progress/terminal/promote/stop DB update checks `execution = expected` atomically.
   - **Permission attenuation**: worker caps `<=` parent policy at launch, promote, AND resume; tightening parent tightens open approvals.
   - **Origin interactivity**: scheduled/unattended origins are headless and **fail-closed**.
   - **Detached approvals**: outlive parent turn, hold slot, bounded timeout, settle cleanly on stop/delete/shutdown.
   - **Concurrency & Unicode logs**: FIFO queue; paginate by **Unicode code points** (no split UTF-16 surrogates/UTF-8); redact before publish/readback.
   - **Owned-process-tree reclaim**: await descendant exit, remove private temps, leave unrelated same-named processes alive.
2. **Probe, Lock & Gate**: hold lookup -> advance `executionId` -> release stale reply -> rejected; verify child exits on stop/crash. Test real-DB kill/reopen (`active=lost`, PID cleared, `stopped=stopped`) + UTF-8/emoji pagination; trigger `G13`/`G14`; route in CI/`check:push`.
## Done Criteria
- `DONE`: all 7 contracts tested (crash recovery, stale fencing, attenuation, unrelated-process survival).

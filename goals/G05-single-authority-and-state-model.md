# G05 — Single Authority, Core/Shell & State-Model Ablation
Depends: `G04` | Trigger: UI+backend, shell+core, CLI+daemon, multi-session/streaming, or mutable globals.
## Execute
1. **Measure** (read source; emit 3 tables): **Missing States** (queued/steer resend, history rewrite, mid-op switch, concurrent writers, stream gaps, unmount/restart); **Implicit States** (module `Map`/`Set`/globals, UI local state/refs, closures, timers, memory-vs-DB splits); **Ablation Candidates** (parallel contexts -> 1 pure kernel + ID store + `origin`; stored mirrors `phase`/`pendingKind`/`status` -> pure selectors; guessing sets/tombstones -> authoritative `origin`/server `seq`).
2. **RedProbe**: prove shell import in core, direct sensitive-mutation bypass, or stale async overwrite passes today.
3. **Clean & Gate**: extract pure `ports/`; shrink-only `check:core-shell-ratchet` (`0/0` target) + ban GUI/transport symbols in headless/turn modules; route sensitive mutations (delete, cancel, perms, tx writes) through 1 coordinator (shrink-only bypass allowlist scanning aliases/destructuring/optional chaining); fence async writes with monotonic `executionId`/`generation`; collapse dual-writes & mirrors. Test stale-completion rejection (start->cancel/replace->late reply->unchanged), unmount/restart cleanup, single coordinator, 0 dual-write drift. Wire in `check`/CI; delete prose. Reject: pure single-layer lib -> `N/A`.
## Done Criteria
- `DONE (0/0)` or `FROZEN (N->M)` + 3-table audit + fencing test + ratchet probes green.

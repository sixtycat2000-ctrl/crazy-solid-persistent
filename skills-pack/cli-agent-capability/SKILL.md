---
name: cli-agent-capability
description: >-
  Design or review agent capabilities: native tool vs composable CLI vs shell script, migration,
  and managed passthrough domains.
---

# Composable CLI Agent Capability
Sorting/filtering/joining/looping/formatting -> shell scripts. State writes/auth/locks/consistency -> host authority.
## Routing
| Need | Use | Rule |
| --- | --- | --- |
| Filter/sort/join/format | Shell call | No tool/query variant; put craft in skill |
| Atomic domain op | Registry verb | Explicit args, backend auth, chainable |
| App-state ext CLI | **Passthrough** `<app> <ext> <argv...>` | Verbatim `argv`/`stdout`/exit; receipt on `stderr` |
| Multi-write tx/lock/recovery | 1 backend op | Mid-script fail can't partial-commit |
| Live UI/device/turn/subagent | Native tool | Archive queries stay CLI |
Litmus: "5->20 records: only script changes; perms/idempotency/errors identical?"
## Contract
1. **1 registry**: `list`, `describe`, policy, exec share 1 decl.
2. **Output**: chainable IDs; `revision` on edits; stable `[]`; `--json` (fail: empty `stdout`, 1 JSON error `stderr`); `--json-envelope`; `--jsonl`.
3. **Retry**: `idempotent` | `idempotency_key` (once/key+input) | `non_idempotent` (read first) | `reversible_write` (`undoSpec`, receipt, revision guard).
4. **Exits**: `0` ok | `1` internal | `2` args (`describe`) | `3` auth/denied/rejected (no blind retry) | `4` cred missing/expired | `5` transient/lost reply (follow retry). Passthrough: proxied exit + attribution on `stderr`.
## Migration
1-wave migrate callers/docs/skills; delete legacy tools/CRUD wrappers. Measure **same task** (accuracy, turns, tokens, latency; single & batch).

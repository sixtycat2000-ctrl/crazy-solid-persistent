# High-Cost Failure Signatures

Extend the deterministic guard instead of adding prose.

| Boundary | Failure | Root Cause | Guard |
| --- | --- | --- | --- |
| **Core/Shell** | Core cannot run headless; dual-writes | UI/shell import in core instead of port | Shrink-only ratchet (Core bans runtime shell; Ports ban type-only) |
| **Hidden Overlays** | Pre-warmed hidden window stalls/times out | Hide throttling freezes RAF/heartbeat before `show()` | Explicit throttle policy + warm-start test |
| **IPC/Pipe Drain** | `connection closed` on daemon upgrade | Pipe closes before client reads exit frame | Flush grace + PID-exit fallback + contract test |
| **HTTP/1.1 Pool** | >5-6 local streams stall | Plain `http:` hits 6-socket browser cap (keep `https:`/PAC/407 on OS stack) | 12-way loopback + redirect-reject test |
| **Native FFI/Unicode** | CJK/emoji mojibake or split surrogates | ANSI default (`DllImport`) or delayed surrogate write | Native CJK + 4-byte emoji + mid-chunk test |
| **Redaction FP** | Legit logs/memory rejected as secret | `YYYYMMDDTHHMMSSZ` / UUID trips entropy rule | Corpus recall + benign exemptions + idempotence |
| **Dev/Prod Parity** | Dev green, packaged fails on startup | Dev/packaged flags untested packaged | Separate source vs packaged receipts |
| **Hermetic Drills** | Relaunch loses env, hits real profile | Env-only isolation without prod blocker | Test-only metadata + fail-closed prod blocker |
| **Multi-Context UI** | Dropped metadata, lost prompts, drift | Local state dupes, bypasses, unfenced clears | Shared kernel + ID store + `origin` + ratchet + BFS |
| **Parallel E2E** | Snapshot timeouts; dropped `:hover` | Tight timeouts; hover w/o focus | Serial focus vs parallel headless queue + helper tests |
| **Search & Triggers** | Keystroke stall; child delete wipes FTS | Online fetch on key; unscoped SQL delete trigger | No-network hot-path + scoped trigger DB + delayed-release test |
| **Stale Cache** | Gate green after edits | SHA/mtime cache instead of content digest | Content-digest checkpoint + exec proof + artifact hash |

# G19 — UI, Packaging, Cross-OS & Perf (Profile-Gated)
Depends: `G10` | Enable ONLY matching sub-profiles; absent = `N/A` | Install: [`verify`](../skills-pack/verify/SKILL.md).
## Execute
- **`[Web UI]`**: 0-warn owned primitives & tokens (ban raw colors/unknown classes where DS exists). Return paths & competing states (Escape/reopen, pointer dismiss, pending/disabled, theme control, narrow->expand, spinners, focus restored w/o synthetic `focus()`). Axe a11y (`incomplete`=gap; unapproved fails block). Visual baselines per OS/arch. Hermetic E2E: isolated profile, port `0`, `/tmp/` logs, doctor check.
- **`[Desktop Shell]`**: default specs to **serial OS-focus queue**; parallel headless ONLY after auditing spec + all helpers for 0 focus/shortcut/menu/tray/dialog/clipboard/pixel claims (new claim pulls importers back). Real-profile canary: snapshot -> `SIGTERM` real `launcherPid` -> descendant exit + cleanup + untouched canary (`inconclusive` if external touch); isolate `HOME` overrides on macOS. Hidden pre-warmed overlays must not freeze RAF/heartbeat before `show()`. Guard plain `http:` vs 6-socket cap (keep `https:`/PAC/407 on OS CA stack).
- **`[Windows Native]`**: explicit Unicode P/Invoke/FFI (never ANSI; atomic UTF-16 surrogates); pipe flush grace + PID-exit fallback; snapshot timeouts + retry under VM load.
- **`[Packaged Binary]`**: test real packaged mode (never infer dev->prod or macOS->Windows); fail-closed blocker for test-only metadata in prod artifacts; matching-OS digest before/after suite.
- **`[Perf Gate]`**: separate `bench:*`, same host/fixture, alternating runs; 4 states (idle, single, concurrent, reclaim). `regression`/`control-failed` => reject; `not-verified`/non-zero => `INCOMPLETE`.
## Done Criteria
- `DONE`: active sub-profiles pass w/ receipts (absent=`N/A`; missing OS=`NOT VERIFIED (<os>)`).

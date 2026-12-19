---
name: verify
description: >-
  Black-box verification in the real running app via existing E2E or an isolated instance when
  unit/contract tests cannot observe the user path.
---

# Real-App Black-Box Verify
Check plan/surface; prefer E2E. Else read `features/<surface>.md`, launch isolated, logs in `/tmp/` (no reload loop).
- **Launch**: `launcherPid`, temp profile/data, debug URL. **Never touch real profile.**
- **Doctor**: (1) health/debug ok, (2) HTTP 200, (3) logs writing, (4) read-only real-profile **canary snapshot**.
- **Drive**: visible controls/public entries; restart full process after cross-process edits (no hot-reload trust).
- **Cleanup**: `SIGTERM` real `launcherPid` (not wrapper); verify descendants exited, temp deleted, unrelated live; diff canary (`inconclusive` if external touch).
- **Evidence**: routine -> task reply (scope, cmd, output, limits). Immutable `PROOF.md` (bidirectional `Consumer`) only for releases/audits/decisions.

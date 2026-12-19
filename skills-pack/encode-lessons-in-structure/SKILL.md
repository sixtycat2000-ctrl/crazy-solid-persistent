---
name: encode-lessons-in-structure
description: >-
  Turn repeated instructions or review corrections into types, runtime checks, lint, ratchets, or
  tests, then delete the superseded prose.
---

# Encode Lessons in Structure

A rule written twice proves prose failed — encode it structurally now.

1. **Choose highest carrier**: delete duplicate state/path -> tighten types/enums/schemas -> add zero-warn lint, shrink-only ratchet, or regression test -> wire gate script into `check` + hosted CI.
2. **Prove it bites**: verify BOTH violating fixture (fail) and clean fixture (pass).
3. **Delete prose**: remove superseded reminders from `AGENTS.md`, skills, and docs (keep only gate anchor or un-automatable judgment heuristic + concrete historical failure).

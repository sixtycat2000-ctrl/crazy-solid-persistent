---
name: prompt-cache
description: >-
  Audit and protect context compilers, system prompt prefix stability, tool exposure,
  micro-compaction, and multi-provider prompt cache hit rates.
---

# Prompt Cache
**READ_ONLY** (no paid calls w/o auth). Use deterministic wire trajectory tests + offline log audits.
## 6 Invariants
1. **Volatility order**: `tools[]` -> platform -> agent -> bundled skills -> cwd -> session -> dynamic tools (0 per-turn/workspace state before `stablePrefix`).
2. **Branch-deduped deltas**: workspace/catalog/side-chat/images/skill mentions -> turn reminders (1 stable ID/entity); never mutate `system`/`extraSystemPrompt`.
3. **Frozen `tools[]`/skills**: pure-instruction skill mentions mount read-only resources only; only tool-granting skills promote.
4. **Sticky watermark eviction**: persisted high/low watermarks; no sliding prune or in-place historical assistant edits (breaks overflow detection).
5. **Redaction-safe digests**: below thresholds (`h:<16-hex>` = 18 < 20 entropy / 32 hex regex).
6. **Prior digests**: log old default SHA-256 before changing defaults (separates release cold-start from drift).
## Triage
- `prefix_preserved && cacheRead===0`: upstream TTL/KV eviction/min-tokens (not drift).
- Missing usage (`null`/`undefined`): stay `incomplete` (**never `0`**).
- Check provider limits: breakpoint caps, deferred placeholders, RPM bucket inheritance, block min tokens.

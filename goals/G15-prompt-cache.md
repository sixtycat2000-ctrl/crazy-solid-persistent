# G15 — Prompt Cache Architecture
Depends: `G05` | Trigger: LLM prompts, tools, compaction, multi-turn sessions | Install: [`prompt-cache`](../skills-pack/prompt-cache/SKILL.md) (all rules/triage live there).
## Execute
1. **Audit**: inspect `system` assembly, tool mutations, eviction/compaction, digest lengths vs redactor thresholds, missing-usage coercion.
2. **Enforce 6+1 invariants** (details in `prompt-cache/SKILL.md`): monotonic volatility ordering; branch-deduped turn deltas (1 stable ID/entity); frozen `tools[]`/skills on warm turns; sticky watermark eviction (no in-place assistant edits); redaction-safe digests (`h:<16-hex>`); recorded prior default SHA-256; `prefix_preserved && cacheRead===0` = upstream eviction & `null/undefined` stays `incomplete` (never `0`).
3. **Lock & Gate**: deterministic vertical wire trajectory test (orchestrator->runtime->gateway, NO paid API) across skill mention, tool toggle, warm turns, branch compaction, workspace switch; ban in-place edit APIs via lint; add offline `--strict` log auditor; wire in `check`/CI.
## Done Criteria
- `DONE`: invariants enforced by deterministic local tests + log auditor ready + `prompt-cache` installed.

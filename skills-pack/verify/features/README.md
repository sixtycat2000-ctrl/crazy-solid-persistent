# Black-Box Feature Recipes

Rules (enforced by `check:docs`):
1. Exact 4 H2 headings in order: `## Sub-features`, `## How to get to it (user POV)`, `## Driving it`, `## Gotchas`.
2. Zero internal paths/class names (survives refactors).
3. Zero fixed finding IDs (open items live in `findings.jsonl`).
4. Indexed in `surfaces.jsonl` (zero orphans).

Copy [`_template.md`](_template.md).

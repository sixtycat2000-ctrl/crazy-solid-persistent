---
name: no-comments
description: >-
  Remove unnecessary implementation comments and unsafe suppressions while preserving directives
  and public SDK docs, encoding real constraints into structure first.
---

# No Comments
Dual track: **AST/tokenizer gate** (no regex; shrink-only brownfield allowlist) + **independent diff review**.
## Exemptions (Keep)
- **Directives**: `#!/`, `//go:build|embed|generate`, `#![`/`#[`, `coding:`, `SPDX-*`, `/// <ref`, `@vite-ignore`, approved scoped lint directives.
- **Public API docs (`isPublicLibrary`/SDK only)**: Javadoc, Go exported docs, `///`/`//!` rustdoc, exported JSDoc, public Python docstrings. **Bodies stay 0-comment.**
- **Single-line invariant**: `// INVARIANT:` or `# INVARIANT:` (never `/* ... */`).
## Triage
| Kind | Action |
| --- | --- |
| Narration/history (`// Phase 2`) | **Delete**; rename/simplify |
| Workaround/surprise | **Fix root cause**, delete |
| Constraint (`do not remove`, `sorted`) | Trace + git log; **encode in type/check/test/lint FIRST**, delete |
| External OS/proto/SDK quirk | Single-line `INVARIANT:` + test |
| Unsafe suppression (`@ts-ignore`/`@ts-nocheck`, bare `# type: ignore`/`# noqa`, unscoped `//nolint`, safety `#[allow]`/`@SuppressWarnings`) | **Fix defect**, remove |
Stay in scope. Report: deletions, kept exemptions, root fixes, encoded constraints, open items.

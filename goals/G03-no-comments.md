# G03 — No-Comments Domain
Depends: `G01` | Always (`GREENFIELD`: `0/0`) | Install: [`no-comments`](../skills-pack/no-comments/SKILL.md) (rules/triage) | Ref: [`profiles/five-stacks.md`](../profiles/five-stacks.md), [`scripts/gates/check-ratchet-pattern.mjs`](../scripts/gates/check-ratchet-pattern.mjs).
## Execute
1. **Measure (AST/tokenizer ONLY, never regex)**: run stack parser from `five-stacks.md`; skip header-verified generated/vendor files; count non-exempt comments, unsafe suppressions, constraint comments.
2. **Exemptions** (see `no-comments/SKILL.md`): (a) machine directives (`#!/`, `//go:build|embed|generate`, `#![`/`#[`, `coding:`, `SPDX-License-Identifier:`, `/// <reference`, `/* @vite-ignore */`, approved scoped lint directives); (b) public API docs ONLY if `isPublicLibrary` (bodies still 0-comment); (c) single-line `// INVARIANT:` / `# INVARIANT:` (never block `/* ... */`).
3. **RedProbe**: non-exempt comment fails; `INVARIANT:`, `"https://example.com"`, `/a\/\/b/`, directive (`//go:build linux`, `#!/usr/bin/env node`, SPDX) exit `0`; `--regenerate` on growth exits `1` without writing.
4. **Clean & Lock**: follow `no-comments/SKILL.md` (narration->delete, workaround->fix root, constraint->encode type/check/test/lint FIRST, external quirk->`INVARIANT:`+test, strip unsafe suppressions). Large brownfield: scoped batch + `--bootstrap` shrink-only allowlist. Wire `check:no-comments` in `check`/CI; delete style prose. Reject: only if owner mandates body comments (still ban unsafe suppressions).
## Done Criteria
- `DONE (0/0)` (`{}`) or `FROZEN (N files/M -> X/Y)` + directive/URL/regex FP + red/green/regen-refusal probes passed.

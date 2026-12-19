# G21 — Meta-Skills & Ongoing Change Loop
Depends: `G01`-`G10` (capstone) | Always | Golden: `AGENTS.md` (`<=10L`) + `.agents/skills/*` + `.agents/README.md` + `encode-lessons-in-structure` + `check`/`check:local`/`check:push`/CI.
## Execute
1. **Install** (`skills-pack/` -> `<target>/.agents/skills/`, isolated from product/runtime skills): always `development-quality`, `testing`, `no-comments`, `encode-lessons-in-structure`; conditional `verify` (`G19`/`G16`), `verify-formal` (`G13`/`G14`), `cli-agent-capability` (`G16`), `prompt-cache` (`G15`). Write `.agents/README.md` indexing ONLY installed skills (excluded from prod bundles).
2. **Lock Loop** (6-line `AGENTS.md` -> skills + gates + CI): `check:local -- --plan` -> `surfaces.jsonl`/open `findings.jsonl` -> red repro -> minimal fix/ablate -> test -> `check:local` -> read-only diff audit (stateful/multi-file) -> `check:push` -> hosted CI. Rule seen twice -> `encode-lessons-in-structure` (`L1 Eliminate -> L2 Poka-Yoke -> L3 Gate`), **delete prose**. Formal edits route to `check:formal` + liveness; weakenings require `Accept-Contract-Change: <reason>`.
3. **Verify & Prune**: confirm shipping bundle/image excludes `.agents/skills/`; delete duplicated prose & volatile status text. Probe: plant `violated by today's code` or dead path in `SKILL.md` -> `check:docs` fails -> clean -> pass.
## Done Criteria
- `DONE`: `AGENTS.md <=10L`, triggered skills installed/indexed, bundle isolated, `check:docs` green, loop wired in hooks + CI.

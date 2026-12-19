# G02 — Code-as-Golden-Source (Zero ADRs, Zero Drifting Docs)
Depends: `G01` | Tier `M`/`L` (Tier `S`: 6-line `AGENTS.md` + `.gitattributes` only; rest `N/A`) | Golden: code, types, schemas, manifests, JSONL, tests, git (**0 ADRs**; API docs only if `isPublicLibrary`).
## Execute
1. **Measure & RedProbe**: count `AGENTS.md` lines, scripts/wrappers, settled `plans/*.md`, ADRs, `RELEASE_NOTES_*.md`, hand-copied tables, `:line` anchors, uncited `verify-proof/`, committed `.log`/`.jsonl`, volatile `SKILL.md` text. Prove dead cmd/path/link or settled plan passes today.
2. **Migrate**:
   - Shrink `AGENTS.md` `<=10` lines ([`templates/AGENTS.minimal.md`](../templates/AGENTS.minimal.md)), real commands only.
   - `>15` cmds: 1 `commands-manifest` (`dev|build|check|test|bench|release` + tiny allowlist), shrink-only `MAX_TOP_LEVEL_SCRIPTS`, flag `>=3` aliases, `--check` table parity.
   - [`templates/plans-README.template.md`](../templates/plans-README.template.md): `TODO|IN PROGRESS|BLOCKED` => 1 `plans/NNN-<slug>.md`; `DONE|REJECTED` => **DELETE** (git = history). Delete ADRs after encoding live invariants into code/tests/ratchets.
   - Replace static tables with live queries/JSONL (`surfaces`, `core-cases`, `findings`); replace `:line` with `` `symbol` (`path`) `` or `<test-file> "<title>"`; merge release notes into prepended `RELEASE_NOTES.md`/`CHANGELOG.md` (keep API docs/semver if `isPublicLibrary`).
   - Immutable `verify-proof/YYYY-MM-DD-<slug>/PROOF.md` ([`templates/PROOF.template.md`](../templates/PROOF.template.md)): 7 fields (`Source` 7-64 hex, `Target`, `Command`, `Expected`, `Observed`, `Limits`, `Consumer`), bidirectional cite, reject `M`/`R` on tracked proofs, reject deleting cited, retire uncited, logs in gitignored `logs/verify-proof/`.
   - Ban volatile skill text (`violated by today's code`, `remain UNWIRED`, `\d+ rows at the YYYY-MM-DD`). Enforce 4-H2 black-box recipes ([`skills-pack/verify/features/_template.md`](../skills-pack/verify/features/_template.md)): no internal paths or `fixed` IDs.
3. **Gate**: wire `check:docs` across all rules above; delete retired docs & raw logs.
## Done Criteria
- `DONE`: `AGENTS.md <=10L`, 0 ADRs/dup tables/settled plans, API docs kept if `isPublicLibrary`, `check:docs` + probes green.

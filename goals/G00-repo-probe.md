# G00 — Repo Probe & Goal Board
Depends: none. **No regex scanners** (`https://`, fixtures, CLI logs lie); use `git ls-files`, manifests, native tools, source reads.
## Execute
1. **Stack/Host**: detect `Go`/`Rust`/`Node/TS`/`Python`, monorepo pkgs, lockfiles, pins, FFI, host tools (`java` for TLC, `lean`, browsers, OS); read [`profiles/four-stacks.md`](../profiles/four-stacks.md).
2. **Tier/Flags**: `S` (`<=10` files, 1 pkg: `G01`,`G03`,`G10`min,`G20`?,`G21`min) | `M` (`11-100` or multi-mod: +`G02`,`G04`,`G05`?,`G06`,`G07`,`G09`,`G11`+triggers) | `L` (`>100`/multi-agent/monorepo/shipped: full `G01`-`G21`). Flags: `isPublicLibrary`, `isMonorepo`, `hasHostedCI`, `dirtyWorktree` (record, never touch).
3. **Mode**: `GREENFIELD` (empty `[]`/`{}` Day 0) | `BROWNFIELD` (flag legacy slow tools, map layers, measure via AST/compiler/runner).
4. **Probe**: inspect `AGENTS.md`, `.gitattributes`, `.gitignore`, hooks, CI, `check`/`test`, `.agents/skills/`, stale `plans/`/ADRs, catalogs, formal dirs; read entrypoints for `core`/`shell|ui`/`shared`/`ports`, catch-alls, cycles, dual-writes, implicit state (globals, maps/sets, UI mirrors, timers, closures).
5. **Triggers** (deps + call sites): LLM -> `G15`,`G17`; CLI -> `G16`; DB/backup -> `G08`; shells/queues/subagents/daemons -> `G18`; UI/desktop/pkg/OS -> `G19` (only matching sub-profiles); parsers/codecs/policy -> `G12`; stateful/`await` races -> `G13`,`G14`; evals/bench -> `G17`; deps/archives/egress/auth/secrets -> `G07`,`G20`.
6. **Baseline & Board**: run existing checks read-only (0 edits); record fails/skips/timings. Emit `G00`-`G21` (`TRIGGERED|DEBT|CLEAN|OPTIONAL|N/A|BLOCKED`) + evidence + tool gaps; init `.harden/goal-ledger.json` if persistent.
## Done Criteria
- `G00`-`G21` board grounded in real files/tool outputs, Tier, Mode, flags, and `dirtyWorktree` baseline recorded.

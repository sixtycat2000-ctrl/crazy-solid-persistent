# crazy-solid-persistent

Pure English agent spec (zero fluff). **First principles · zero tolerance · fast deterministic tooling over prose.**

- **5 stacks**: Java · Go · Rust · Node/TS · Python (no PHP) — fast modern stack (`pnpm`, `oxlint`, `oxfmt`, `Vitest`, `uv`, `ruff`).
- **Red-or-Delete**: always-green slop tests deleted on sight.
- **Golden Source**: 0 ADRs, 0 dup docs, 0 body comments (`INVARIANT:` + directives + SDK docs).
- **Hosted CI** = unbypassable gate. **DAG `G00`–`G21`**, Tier `S/M/L`, `.harden/goal-ledger.json`.

## Invoke

```text
Read SKILL.md at https://github.com/sixtycat2000-ctrl/crazy-solid-persistent (or <path>).
Run G00 -> Goal Board (G00-G21). Execute <all|G03|G11|G13,G14> via 9-step loop.
Migrate per profiles/five-stacks.md, delete slop/ADRs/prose, prove red+green, diff audit.
```

Global install: `ln -s <path>/crazy-solid-persistent ~/.agents/skills/crazy-solid-persistent`

## Multi-Goal DAG

```mermaid
flowchart TD
    G00["G00 Probe"] --> G01["G01 Toolchain/CI"]
    G01 --> G02["G02 Golden Source"] & G03["G03 No-Comments"] & G04["G04 Feature/Graph"]
    G04 --> G05["G05 Single Auth"] & G06["G06 Logs"]
    G01 --> G07["G07 Secrets"] & G20["G20 Deps/Sec"]
    G05 --> G08["G08 DB/Recovery"] & G09["G09 Test Intel"]
    G02 --> G09
    G09 --> G10["G10 Exec Proof"] & G11["G11 Delete Slop"]
    G05 --> G12["G12 PBT"] & G13["G13 BFS/Races"] & G15["G15 Prompt Cache"] & G16["G16 CLI"]
    G08 --> G14["G14 TLA+/Lean4"] & G18["G18 Async/Tasks"]
    G13 --> G14
    G15 --> G17["G17 Eval Isolation"]
    G10 --> G19["G19 UI/Pkg/OS/Perf"] & G21["G21 Meta-Skills"]
    G02 --> G21
```

## 9-Step Goal Loop

```mermaid
stateDiagram-v2
    [*] --> Measure
    Measure --> REJECTED: premise falsified
    Measure --> Contract: verified
    Contract --> RedProbe
    RedProbe --> Clean: 1-wave migrate/fix
    Clean --> LockTests: Red-or-Delete
    LockTests --> EncodeGate: ratchet + CI
    EncodeGate --> DeleteProse: drop prose/ADRs/plans
    DeleteProse --> Audit: read-only diff
    Audit --> Clean: defect
    Audit --> DONE: 0/0
    Audit --> FROZEN: shrink-only
    Audit --> BLOCKED: missing tool/OS/auth
```

## Code as Golden Source

```mermaid
flowchart LR
    M["commands-manifest"] --> D1["catalog + budget"]
    L["log schema"] --> D2["no bare print + events"]
    C["surfaces/core-cases/findings.jsonl"] --> D3["test:intel + FKs"]
    R["runner discovery"] --> D4["1 project/test"]
    G["layer/unit snapshots"] --> D5["0 cycles + shrink-only"]
    T["types + tests"] --> D6["no comments/ADRs"]
    P["plans/README.md + git"] --> D7["settled = deleted"]
    E["verify-proof/PROOF.md"] --> D8["immutable + Consumer link"]
```

## Formal Sync (TLC + Lean 4 + BFS)

```mermaid
flowchart TD
    REG["formal-targets registry"] --> ROUTE["check:local / CI"]
    ROUTE --> TLC["TLA+: pos -coverage>0 + 1-guard-off neg .cfg"]
    ROUTE --> LEAN["Lean4: sorry probe + -DwarningAsError + JSON oracle + AST liveness"]
    ROUTE --> BFS["explore-states: clone/sync/required*/auditKey + sqlite-replay + schedules"]
    BFS -->|VIOLATION| REG_TEST["replayPath -> permanent regression"]
```

```mermaid
sequenceDiagram
    participant R as Runner
    participant L as lean -DwarningAsError
    participant T as Conformance Suite
    participant P as Real Prod/DB
    R->>L: AST liveness check + sorry stdin probe
    L-->>R: 0 zombies + exit 1 on sorry
    T->>L: --run Spec.lean (JSON array stdin)
    L-->>T: JSON results stdout
    T->>P: identical Cartesian matrix
    P-->>T: exact equality or FAIL
```

## Test Matrix (`L0-L6 x F/V/P/S`)

```mermaid
flowchart LR
    D["diff"] --> RT{"route"}
    RT -->|unknown/global| F["Full check"]
    RT -->|docs| DO["check:docs"]
    RT -->|surface| SC["L0 static | L1 unit/PBT/BFS | L4 DB/CLI/E2E | L5 4-state perf | L6 pkg/OS"]
    F & SC --> PR{"target>=1 non-skip + no-retry + digest + Red-or-Delete"}
    PR -->|yes| OK["PASS"]
    PR -->|no| NO["FAIL | INCOMPLETE | NOT VERIFIED"]
```

## Map

[`SKILL.md`](SKILL.md) · [`five-stacks`](profiles/five-stacks.md) · [`goals/`](goals/G00-repo-probe.md) (`G00`-`G21`) · [`scripts/gates/`](scripts/gates/explore-states.mjs) · [`formal-examples/`](formal-examples/TaskLifecycle.tla) · [`skills-pack/`](skills-pack/development-quality/SKILL.md) · [`templates/`](templates/AGENTS.minimal.md) · `node scripts/validate-template.mjs`

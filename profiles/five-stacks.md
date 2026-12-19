# Five-Stack Matrix (Java · Go · Rust · Node/TS · Python — No PHP)

Migrate legacy tools onto this column in `G01` (`npm/yarn->pnpm`, `ESLint+Prettier->oxlint+oxfmt`, `Jest->Vitest`, `pip/black/flake8/isort->uv+ruff`). Hosted CI = unbypassable gate; local hooks = fast feedback; monorepo `check` fans out with per-package/language proof.

| Rule | Java (21+) | Go (1.22+) | Rust (stable) | Node/TS (24+) | Python (3.12+) |
| --- | --- | --- | --- | --- | --- |
| Lock/Pin | `.java-version`, `gradlew`/`mvnw` + lockfile | `go.mod` `toolchain`, `go.sum`, `go mod verify` | `rust-toolchain.toml`, `Cargo.lock`, `--locked` | `.nvmrc`, `only-allow pnpm`, `--frozen-lockfile` | `.python-version`, `uv.lock`, `uv lock --check` |
| Format | `spotless:check` | `gofmt -l .` (empty) | `cargo fmt --all -- --check` | `oxfmt --check` | `ruff format --check` |
| Lint (0 warn) | Checkstyle(0) + SpotBugs + ErrorProne `-Werror` | `golangci-lint run` (`errcheck,govet,staticcheck,revive,gocritic`) | `cargo clippy --workspace --all-targets -- -D warnings` | `oxlint --max-warnings 0` | `ruff check` (`--exit-non-zero-on-fix`) |
| Prod Types | `javac -Xlint:all -Werror` + NullAway | `go build ./... && go vet ./...` | `cargo check --workspace --all-targets` | `tsc --noEmit` (`strict`, `noUnused*`, `noFallthrough*`) | `pyright` strict / `mypy --strict` |
| Test Types | `testCompile -Xlint:all -Werror` | `go vet ./...` | `cargo clippy --all-targets -- -D warnings` | `tsc --noEmit -p tsconfig.tests.json` | `pyright tests/` / `mypy --strict tests/` |
| Focus/Skip | Ban focus; `@Disabled` needs issue+expiry | `t.Skip` env-gated; `f.Fuzz` smoke | `#[ignore]` needs host-gate/issue | `.only` error; `.skip/.fixme/.fail` guarded | `@pytest.mark.skip` guarded (`skipif`+reason ok) |
| Suppressions | Unscoped `@SuppressWarnings`, `CHECKSTYLE:OFF` | Bare `//nolint` | Safety/correctness `#[allow]` | `@ts-ignore`, `@ts-nocheck`, `oxlint-disable` | Bare `# type: ignore` / `# noqa` |
| Comment AST | `javac`/JavaParser/Tree-sitter | `go/parser` (`ParseComments`) | `syn`/`proc-macro2`/Tree-sitter | `@babel/parser` (`ast.comments`) | `tokenize` (`COMMENT` only) |
| Directives | `SPDX-*`, license, SDK Javadoc | `#!/`, `//go:build|embed|generate`, `SPDX-*`, SDK docs | `#!/`, `SPDX-*`, `#![`/`#[`, SDK `///`/`//!` | `#!/`, `SPDX-*`, `/// <ref`, `@vite-ignore`, SDK JSDoc | `#!/`, `coding:`, `SPDX-*`, scoped `# pyright/ruff`, SDK docstrings |
| Inline Excep | `// INVARIANT:` | `// INVARIANT:` | `// INVARIANT:` | `// INVARIANT:` | `# INVARIANT:` |
| Graph/Layers | ArchUnit (`layers`, `beFreeOfCycles`) | `depguard` + `go list -json` | workspace crates + `cargo-deny` + `cargo metadata` | AST scanner + `check-unit-edge-ratchet.mjs` | `import-linter` + `ast` |
| Exec Proof | JUnit `TEST-*.xml` | `go test -json` | `cargo test --locked` (`N passed`) | Vitest JSON / Node JUnit (`check-execution-proof.mjs`) | `pytest --junitxml` (exit 5=FAIL) |
| Race/Conc | `jcstress` + BFS | `go test -race ./...` + BFS | `loom`/`shuttle`/`miri` + BFS | `fc.schedulerFor` + `explore-states.mjs` | `asyncio` scheduler + BFS |
| PBT | `jqwik` | `pgregory.net/rapid` | `proptest` (persist regressions) | `fast-check` + reporter | `hypothesis` (`derandomize=True`) |
| Formal | TLA+ / Lean4 JSON | TLA+ / Lean4 JSON | TLA+ / Kani / Lean4 JSON | TLA+ / Lean4 (`lean-conformance-bridge.mjs`) | TLA+ / Lean4 JSON |
| Logs | SLF4J/Logback JSON; no `System.out/err` | `log/slog` JSON; no `fmt/log.Print*` | `tracing` JSON; no `println!/dbg!` | `pino`/JSONL; no `console.*` | `structlog` JSON; no `print()` |
| Migrations | Flyway + Testcontainers | `goose` + real DB | `sqlx migrate` + real DB | SQL migrations + real DB | `alembic` single-head + real DB |
| Sec/Vuln | OSV-Scanner/OWASP + license | `govulncheck` + `go-licenses` | `cargo audit` + `cargo deny` | `pnpm audit --prod`/OSV + license | `pip-audit` + `pip-licenses` |
| Secret Prev | `gitleaks` + typed config | `gitleaks` + typed env | `gitleaks` + typed env | `gitleaks` + Zod env | `gitleaks` + `pydantic-settings` |
| Hooks/CI | `lefthook` + `./gradlew check` | `lefthook` + `go test -race` | `lefthook` + `cargo test --locked` | `simple-git-hooks` + `pnpm run check` | `lefthook` + `pyright && pytest` |
| Entry | `check` / `justfile` | `Makefile` / `justfile` | `justfile` / `cargo xtask` | `package.json` (`dev|build|check|test|bench|release`) | `Makefile` / `justfile` |

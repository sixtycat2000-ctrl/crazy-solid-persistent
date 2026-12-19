# Four-Stack Matrix (Go · Rust · Node/TS · Python)

Migrate legacy tools onto this column in `G01` (`npm/yarn->pnpm`, `ESLint+Prettier->oxlint+oxfmt`, `Jest->Vitest`, `pip/black/flake8/isort->uv+ruff`). Hosted CI = unbypassable gate; local hooks = fast feedback; monorepo `check` fans out with per-package/language proof.

| Rule | Go (1.22+) | Rust (stable) | Node/TS (24+) | Python (3.12+) |
| --- | --- | --- | --- | --- |
| Lock/Pin | `go.mod` `toolchain`, `go.sum`, `go mod verify` | `rust-toolchain.toml`, `Cargo.lock`, `--locked` | `.nvmrc`, `only-allow pnpm`, `--frozen-lockfile` | `.python-version`, `uv.lock`, `uv lock --check` |
| Format | `gofmt -l .` (empty) | `cargo fmt --all -- --check` | `oxfmt --check` | `ruff format --check` |
| Lint (0 warn) | `golangci-lint run` (`errcheck,govet,staticcheck,revive,gocritic`) | `cargo clippy --workspace --all-targets -- -D warnings` | `oxlint --max-warnings 0` | `ruff check` (`--exit-non-zero-on-fix`) |
| Prod Types | `go build ./... && go vet ./...` | `cargo check --workspace --all-targets` | `tsc --noEmit` (`strict`, `noUnused*`, `noFallthrough*`) | `pyright` strict / `mypy --strict` |
| Test Types | `go vet ./...` | `cargo clippy --all-targets -- -D warnings` | `tsc --noEmit -p tsconfig.tests.json` | `pyright tests/` / `mypy --strict tests/` |
| Focus/Skip | `t.Skip` env-gated; `f.Fuzz` smoke | `#[ignore]` needs host-gate/issue | `.only` error; `.skip/.fixme/.fail` guarded | `@pytest.mark.skip` guarded (`skipif`+reason ok) |
| Suppressions | Bare `//nolint` | Safety/correctness `#[allow]` | `@ts-ignore`, `@ts-nocheck`, `oxlint-disable` | Bare `# type: ignore` / `# noqa` |
| Comment AST | `go/parser` (`ParseComments`) | `syn`/`proc-macro2`/Tree-sitter | `@babel/parser` (`ast.comments`) | `tokenize` (`COMMENT` only) |
| Directives | `#!/`, `//go:build|embed|generate`, `SPDX-*`, SDK docs | `#!/`, `SPDX-*`, `#![`/`#[`, SDK `///`/`//!` | `#!/`, `SPDX-*`, `/// <ref`, `@vite-ignore`, SDK JSDoc | `#!/`, `coding:`, `SPDX-*`, scoped `# pyright/ruff`, SDK docstrings |
| Inline Excep | `// INVARIANT:` | `// INVARIANT:` | `// INVARIANT:` | `# INVARIANT:` |
| Graph/Layers | `depguard` + `go list -json` | workspace crates + `cargo-deny` + `cargo metadata` | AST scanner + `check-unit-edge-ratchet.mjs` | `import-linter` + `ast` |
| Exec Proof | `go test -json` | `cargo test --locked` (`N passed`) | Vitest JSON / Node JUnit (`check-execution-proof.mjs`) | `pytest --junitxml` (exit 5=FAIL) |
| Race/Conc | `go test -race ./...` + BFS | `loom`/`shuttle`/`miri` + BFS | `fc.schedulerFor` + `explore-states.mjs` | `asyncio` scheduler + BFS |
| PBT | `pgregory.net/rapid` | `proptest` (persist regressions) | `fast-check` + reporter | `hypothesis` (`derandomize=True`) |
| Formal | TLA+ / Lean4 JSON | TLA+ / Kani / Lean4 JSON | TLA+ / Lean4 (`lean-conformance-bridge.mjs`) | TLA+ / Lean4 JSON |
| Logs | `log/slog` JSON; no `fmt/log.Print*` | `tracing` JSON; no `println!/dbg!` | `pino`/JSONL; no `console.*` | `structlog` JSON; no `print()` |
| Migrations | `goose` + real DB | `sqlx migrate` + real DB | SQL migrations + real DB | `alembic` single-head + real DB |
| Sec/Vuln | `govulncheck` + `go-licenses` | `cargo audit` + `cargo deny` | `pnpm audit --prod`/OSV + license | `pip-audit` + `pip-licenses` |
| Secret Prev | `gitleaks` + typed env | `gitleaks` + typed env | `gitleaks` + Zod env | `gitleaks` + `pydantic-settings` |
| Hooks/CI | `lefthook` + `go test -race` | `lefthook` + `cargo test --locked` | `simple-git-hooks` + `pnpm run check` | `lefthook` + `pyright && pytest` |
| Entry | `Makefile` / `justfile` | `justfile` / `cargo xtask` | `package.json` (`dev|build|check|test|bench|release`) | `Makefile` / `justfile` |

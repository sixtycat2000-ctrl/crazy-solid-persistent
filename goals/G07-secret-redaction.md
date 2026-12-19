# G07 — Secret Prevention & Redaction
Depends: `G01` | Trigger: keys, tokens, creds, logs, memory/reports, telemetry, screenshots, user files | Ref: [`profiles/five-stacks.md`](../profiles/five-stacks.md).
## Execute
1. **Line 1 — Prevention FIRST**: `gitleaks` (or equiv.) in `pre-commit` + CI (staged diff + history baseline); fail-closed typed startup env schema (Zod/Valibot, `pydantic-settings`, typed Go/Rust config, Java `@ConfigurationProperties`); runtime creds in OS keychain/Vault; `.env.example` placeholder-only.
2. **Line 2 — Egress Redaction** (where egress exists): 1 engine combining shape + charset-weighted entropy + labels; exempt ISO-8601 UTC (`YYYYMMDDTHHMMSSZ`), UUIDs, repo paths, short hashes; enforce at logs, memory/reports, crash dumps, streaming flush (hold partial-secret prefixes), screenshot occlusion (check occluded + adjacent public pixels).
3. **Measure, Probe & Lock**: audit git history/tree, startup env, regexes, egress seams. Probes: fake token blocks scanner; secret shapes + benign look-alikes (`20261219T143000Z`, UUID, path, `h:<16-hex>`). Tests: scanner blocks temp-repo fixture; corpus **100% recall / 0 FP** + borderline; `redact(redact(x)) === redact(x)`; UTF-8/byte chunk-split secret -> 0 leak. Wire in `check`/CI; delete ad-hoc regexes/prose.
## Done Criteria
- `DONE`: Line 1 scanner + typed env + Line 2 (if applicable) 100% recall / 0 FP / idempotent / chunk-safe.

# G20 — Dependency, Supply-Chain & Security Audit
Depends: `G01` | Always (external deps, archives, native runtimes, egress, auth) | Ref: [`profiles/five-stacks.md`](../profiles/five-stacks.md).
## Execute
1. **Measure & RedProbe**: lockfile drift, unpinned deps, prod vulns (archive/zip/tar/XML/YAML/md/DOM/HTTP/SQL first), install scripts, dead prod deps, SHA-256 runtime manifests. Audit path traversal/symlink escape, CSP/perms/IPC & API auth, TLS/CA + redirect rejection, SSRF/loopback auth, parameterized SQL, argv-only exec. Probe `../`, symlink, cross-origin redirect, unauth caller, shell metachars; run stack audit from `five-stacks.md` (never auto-bump breaking majors silently).
2. **Clean, Lock & Gate**: SHA-256 pin SDKs/runtimes; replace vulnerable parsers; drop dead prod deps; fail-closed path-trust, CSP, redirect reject, argv exec, parameterized SQL, authz. Pair negative security tests (traversal, symlink, unauth, expired token, redirect, malformed JSON, metachars) w/ positive controls. Wire frozen lock + hashes + vuln/license + tests in `check`/CI/`release:verify` (offline => `NOT VERIFIED`); delete checklist prose.
## Done Criteria
- `DONE`: 0 high/critical unmitigated prod vulns, pinned hashes ok, security +/- tests green, dead prod deps gone (or `FROZEN` in `findings.jsonl`).

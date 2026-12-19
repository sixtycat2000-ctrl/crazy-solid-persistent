# Plans

Active execution plans only (zero ADRs; code + tests + git history are golden source). Enforce via `check:docs`:
- `TODO|IN PROGRESS|BLOCKED`: 1 `plans/NNN-<slug>.md` file.
- `DONE|REJECTED`: encode invariants in code/tests/gates, **DELETE** `NNN-<slug>.md`, keep 1-line row below so ID never reuses.
- Zero duplicate IDs or orphan `NNN-*.md`.

| ID | Title | Owner | Updated | Status |
| --- | --- | --- | --- | --- |
| 001 | Example: initial core boundary | @owner | YYYY-MM-DD | TODO |

---
name: testing
description: >-
  Write, review, or retire tests: slop deletion, fault injection, sensitivity checks, and gate audits.
---
# Testing Discipline
**Iron Law**: tests exist ONLY to turn **RED** on real faults. Always-green = **slop, DELETE**. Name fault first; derive expected **independently** from contract/oracle.
**Delete on sight**: tautologies (`expect(true).toBe(true)`, `assert True`), mock-echo, mocked decision module, source-regex theater (AST/source ONLY when artifact IS contract, w/ red+green fixtures), retired APIs/dead fixtures, unfalsifiable tests. Use **lowest prod entry**; mocks = external I/O only. Replacing real guard: inject **same fault** into old & retained; refactors stay green.
## 5 Failure-Mode Tables
### 1. Real Artifacts & Behavior
| Anti-Pattern | Misses | Fix |
| --- | --- | --- |
| Regex prod source | Aliases, refactors, dead code | Call real handler; assert payload+effect |
| Re-impl algo / tautology | Drift; always green | Real export + oracle + loopback req |
| Mock decision / private call | Broken wiring / swapped handler | Real route/ctrl/subproc; mock I/O/clock |
| Type/len/exists/count only | Wrong pixels, dropped `\n` | Exact payload/IDs/order/pixels/wire req |
| Pin DOM/CSS/copy/pixels | Override passes; refactor fails | Accessible name, computed style, bounds |
| Skip input / final shot only | Bad focus / 1st URL missed | Real keys/mouse/entry; focus & commits |
| Broad/narrow source scan | False-pos; rigid dir lists | AST exact scope + red/green fixtures |
### 2. Discriminating Inputs
| Anti-Pattern | Misses | Fix |
| --- | --- | --- |
| Pre-sorted / 1-model input | Deleted sort / merged session | Unsorted, dup names/ts, multi-model |
| Wrong limit / pre-decoded | Row cap masks byte / UTF-8 | At/below/above limit; split mid-CJK/emoji |
| 1 state/ver/mode | Sync/str/`"99"<"100"`/dev | Async, num bounds, dev/prod, negs |
| Pre-classified input | Raw parser misclassification | Raw frames->real parser/router/DB |
| Any matching sibling | Detached/wrong handle | Distinct IDs/gens; unauth/old/neighbor |
### 3. Transitions, Failures & Recovery
| Anti-Pattern | Misses | Fix |
| --- | --- | --- |
| Seq req / early cancel | Stale overwrite; dead abort | Hold in-flight, cancel/replace, release old |
| Fixed `sleep` / 1st query | Flakes; pre-transition | Bounded signal wait; fake clock |
| Static / final step only | Stuck pending; modal closes | 1 instance: start->fail->retry->done |
| Happy or "no req" only | Locked keyring=offline | Pair allow+deny+error class+recovery |
| Pre-picked recovery | Missed reconcile; marker rollback | Real DB interrupt->kill/reopen; 2nd idemp |
| Final snap / parent exit | Never trashed; orphan child | Intermediates, child exit, unrelated live |
### 4. Actual Gate Execution
| Anti-Pattern | Misses | Fix |
| --- | --- | --- |
| Exit 0 / 1 sample / 0 fail | 0 matched; crash; retry mask | `>=1` non-skip/target; 1st-attempt result |
| Plan / root runner only | Skipped sub-pkgs; lost flags | Public entry; fail propagates; /pkg proof |
| PBT from fixed examples | 0 gens / replay-only | Run count, hit branches, seed, shrunk case |
| SHA/mtime/cache=identity | Dirty/stale/missed fault | Content+artifact digest+exec receipt |
| Fixed port/profile/bin | Collision; wrong binary | Port `0`, temp profile, pinned bin, cleanup |
| Timing in func test | Noise flakes/masks reg | Separate `bench:*`; alternating same-host |
### 5. Safe Guard Deletion
| Anti-Pattern | Misses | Fix |
| --- | --- | --- |
| Delete by name/count/% | Distinct branch lost | Same fault vs retained; same-scope diff |
| Keep retired/dead fixtures | Blocks valid refactors | Verify consumers; delete dead |
| 1 cov report for all layers | Worker/native shows 0 | Separate subproc/native/pkg proof |

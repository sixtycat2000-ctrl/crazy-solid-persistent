import Lean.Data.Json

namespace TaskTransitionJson

inductive Status where
  | queued | running | completed | failed | stopped | lost
  deriving DecidableEq, Lean.FromJson, Lean.ToJson

inductive Operation where
  | finish | resume | recover
  deriving DecidableEq, Lean.FromJson

structure Row where
  status : Status
  execution : Nat
  deriving DecidableEq, Lean.FromJson, Lean.ToJson

def isActive : Status → Bool
  | .queued | .running => true
  | _ => false

def isResumable : Status → Bool
  | .completed | .failed | .stopped => true
  | _ => false

structure Input where
  row : Row
  expected : Nat
  nextExecution : Nat
  target : Status
  op : Operation
  deriving Lean.FromJson

def transition (i : Input) : Option Row :=
  match i.op with
  | .recover =>
    if isActive i.row.status then some { i.row with status := .lost } else none
  | .finish =>
    if i.row.execution = i.expected ∧ isActive i.row.status ∧ ¬isActive i.target then
      some { i.row with status := i.target }
    else none
  | .resume =>
    if i.row.execution = i.expected ∧ isResumable i.row.status ∧ i.target = .queued then
      some ⟨.queued, i.nextExecution⟩
    else none

theorem stale_write_rejected (i : Input) (h : i.expected ≠ i.row.execution)
    (hop : i.op ≠ .recover) : transition i = none := by
  cases hop' : i.op <;> simp_all [transition, Ne.symm h]

theorem lost_cannot_resume (i : Input) (h : i.row.status = .lost)
    (hop : i.op = .resume) : transition i = none := by
  simp [transition, hop, h, isResumable]

def observe (i : Input) : Lean.Json :=
  let after := transition i
  Lean.Json.mkObj [("accepted", Lean.toJson after.isSome), ("row", Lean.toJson (after.getD i.row))]

end TaskTransitionJson

def main : IO Unit := do
  let raw ← (← IO.getStdin).readToEnd
  let parsed ← IO.ofExcept (Lean.Json.parse raw)
  let cases : Array TaskTransitionJson.Input ← IO.ofExcept (Lean.fromJson? parsed)
  IO.println (Lean.Json.compress (Lean.Json.arr (cases.map TaskTransitionJson.observe)))

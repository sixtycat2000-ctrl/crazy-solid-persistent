namespace TaskTransition

inductive Status where
  | queued | running | completed | failed | stopped | lost
  deriving DecidableEq

inductive Operation where
  | finish | resume | recover
  deriving DecidableEq

structure Row where
  status : Status
  execution : Nat
  deriving DecidableEq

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

theorem recover_preserves_execution (i : Input) (h : isActive i.row.status = true)
    (hop : i.op = .recover) : transition i = some { i.row with status := .lost } := by
  simp [transition, hop, h]

theorem lost_cannot_resume (i : Input) (h : i.row.status = .lost)
    (hop : i.op = .resume) : transition i = none := by
  simp [transition, hop, h, isResumable]

end TaskTransition

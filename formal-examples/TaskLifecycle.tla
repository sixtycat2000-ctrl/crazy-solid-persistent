---- MODULE TaskLifecycle ----
EXTENDS Integers

\* Parameterize every production guard as a BOOLEAN constant so negative .cfg
\* files can flip one guard off at a time and prove the invariant catches it.
CONSTANTS FenceCallback, FenceResume, MaxExecution

VARIABLES status, execution, pendingResume, priorExecution, writerExecution
vars == <<status, execution, pendingResume, priorExecution, writerExecution>>

Active == {"queued", "running"}
Terminal == {"completed", "failed", "stopped"}
Statuses == Active \cup Terminal

Init ==
  /\ status = "queued"
  /\ execution = 0
  /\ pendingResume = -1
  /\ priorExecution = 0
  /\ writerExecution = 0

Start ==
  /\ status = "queued"
  /\ status' = "running"
  /\ writerExecution' = execution
  /\ priorExecution' = execution
  /\ UNCHANGED <<execution, pendingResume>>

\* A worker callback updates status for the execution ID it captured at launch.
Callback ==
  \E writer \in 0..execution, target \in Terminal :
    /\ status = "running"
    /\ ~FenceCallback \/ writer = execution
    /\ status' = target
    /\ writerExecution' = writer
    /\ priorExecution' = execution
    /\ UNCHANGED <<execution, pendingResume>>

ObserveResume ==
  /\ pendingResume = -1
  /\ status \in Terminal
  /\ pendingResume' = execution
  /\ UNCHANGED <<status, execution, priorExecution, writerExecution>>

OtherResume ==
  /\ execution < MaxExecution
  /\ status \in Terminal
  /\ status' = "queued"
  /\ writerExecution' = execution
  /\ priorExecution' = execution
  /\ execution' = execution + 1
  /\ UNCHANGED pendingResume

AdmitObservedResume ==
  /\ pendingResume # -1
  /\ execution < MaxExecution
  /\ status \in Terminal
  /\ ~FenceResume \/ pendingResume = execution
  /\ status' = "queued"
  /\ writerExecution' = pendingResume
  /\ priorExecution' = execution
  /\ execution' = execution + 1
  /\ pendingResume' = -1

Next == Start \/ Callback \/ ObserveResume \/ OtherResume \/ AdmitObservedResume
Spec == Init /\ [][Next]_vars

TypeOK == status \in Statuses /\ execution \in 0..MaxExecution /\ pendingResume \in (-1)..execution
WritesMatchObservedExecution == writerExecution = priorExecution
====

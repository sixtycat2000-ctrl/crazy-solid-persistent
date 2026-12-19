#!/usr/bin/env node
/**
 * Zero-dependency BFS bounded state-space explorer.
 *
 * Drive the real synchronous production transition / reducer directly with an
 * independent invariant checker. Highlights:
 *   - `structuredClone` isolates every visited node and transition input.
 *   - `synchronous()` rejects accidental Promises (prevents truthy Promise pass).
 *   - BFS guarantees the first VIOLATION returns a shortest counterexample trace.
 *   - Coverage checks (`requiredActions`, `requiredSequences`,
 *     `requiredConditions`) fail as INCOMPLETE rather than silent PASS.
 *   - `auditKey: true` reruns a passing keyed model WITHOUT deduplication to
 *     expose unsafe state keys within the declared bounds.
 */
function synchronous(value, label) {
  if (value != null && typeof value.then === "function") {
    void Promise.resolve(value).catch(() => undefined);
    throw new TypeError(`${label} must be synchronous`);
  }
  return value;
}

function endsWith(node, sequence) {
  let cursor = node;
  for (let i = sequence.length - 1; i >= 0; i -= 1) {
    if (!cursor.edge || cursor.edge.action !== sequence[i]) return false;
    cursor = cursor.edge.parent;
  }
  return true;
}

function buildTrace(node, describe) {
  const steps = [];
  let cursor = node;
  for (;;) {
    const action = cursor.edge?.action ?? null;
    try {
      steps.push({ action, state: synchronous(describe?.(cursor.state), "describe") });
    } catch {
      steps.push({ action, diagnosticError: true });
    }
    if (!cursor.edge) return steps.reverse();
    cursor = cursor.edge.parent;
  }
}

function assertBool(value, name) {
  if (typeof synchronous(value, name) !== "boolean") {
    throw new TypeError(`${name} must return a boolean`);
  }
  return value;
}

function runSearch(model, bounds, pathActions) {
  const { maxDepth, maxStates, maxTransitions } = bounds;
  const fired = new Set();
  const stats = { states: 0, transitions: 0, depth: 0 };
  const report = () => ({ ...stats, fired: [...fired], bounds });
  let current;
  let pending;

  try {
    if (
      ![maxDepth, maxStates, maxTransitions].every(Number.isSafeInteger) ||
      maxDepth < 0 ||
      maxStates < 1 ||
      maxTransitions < 0
    ) {
      throw new Error("Invalid exploration bounds");
    }
    const checks = Object.entries(model.invariants ?? {});
    if (checks.length === 0) throw new Error("No invariants declared");

    const conditions = new Map(pathActions ? [] : Object.entries(model.requiredConditions ?? {}));
    const outstanding = new Set(pathActions ? [] : (model.requiredSequences ?? []));
    for (const seq of outstanding) {
      if (!seq.length) throw new Error("Empty coverage sequence");
    }

    const seen = new Set();
    const queue = [];

    function visit(node) {
      current = node;
      node.state = structuredClone(synchronous(node.state, "state"));
      const key = pathActions ? undefined : synchronous(model.key?.(node.state), "key");
      if (!pathActions && model.key && typeof key !== "string") {
        throw new TypeError("Expected a string state key");
      }
      for (const [name, condition] of conditions) {
        if (assertBool(condition(node.state), name)) conditions.delete(name);
      }
      for (const seq of outstanding) {
        if (endsWith(node, seq)) outstanding.delete(seq);
      }
      const duplicate = key !== undefined && seen.has(key);
      if (!duplicate && stats.states >= maxStates) {
        return { ...report(), status: "INCOMPLETE", reason: "maxStates" };
      }
      if (!duplicate) stats.states += 1;
      stats.depth = node.depth;
      for (const [name, check] of checks) {
        if (!assertBool(check(node.state), name)) {
          return {
            ...report(),
            status: "VIOLATION",
            invariant: name,
            trace: buildTrace(node, model.describe),
          };
        }
      }
      if (!duplicate) {
        if (key !== undefined) seen.add(key);
        if (node.depth < maxDepth) queue.push(node);
      }
      return null;
    }

    const initialResult = visit({ state: model.initial(), depth: 0 });
    if (initialResult) return initialResult;

    for (const parent of queue) {
      current = parent;
      const actions = synchronous(model.actions(parent.state), "actions");
      if (!Array.isArray(actions)) throw new TypeError("Expected an action array");
      if (pathActions && !actions.includes(pathActions[parent.depth])) {
        throw new Error(`Replay diverged at step ${parent.depth + 1}`);
      }
      const candidates = pathActions ? [pathActions[parent.depth]] : actions;
      for (const action of candidates) {
        if (typeof action !== "string") throw new TypeError("Expected a string action");
        if (stats.transitions >= maxTransitions) {
          return { ...report(), status: "INCOMPLETE", reason: "maxTransitions" };
        }
        current = parent;
        pending = action;
        const nextState = synchronous(
          model.transition(structuredClone(parent.state), action),
          "transition",
        );
        pending = undefined;
        stats.transitions += 1;
        fired.add(action);
        const failure = visit({ state: nextState, depth: parent.depth + 1, edge: { parent, action } });
        if (failure) return failure;
      }
    }

    if (pathActions) return { ...report(), status: "REPLAYED" };
    if (conditions.size > 0) {
      return {
        ...report(),
        status: "INCOMPLETE",
        reason: "missing conditions",
        missingConditions: [...conditions.keys()],
      };
    }
    const missingActions = (model.requiredActions ?? []).filter((a) => !fired.has(a));
    if (missingActions.length > 0) {
      return { ...report(), status: "INCOMPLETE", reason: "missing actions", missingActions };
    }
    if (outstanding.size > 0) {
      return {
        ...report(),
        status: "INCOMPLETE",
        reason: "missing sequences",
        missingSequences: [...outstanding],
      };
    }
    if (maxDepth > 0 && stats.transitions === 0) {
      return { ...report(), status: "INCOMPLETE", reason: "no transitions" };
    }
    return { ...report(), status: "PASS" };
  } catch (error) {
    return {
      ...report(),
      status: "ERROR",
      message: String(error),
      pending,
      trace: current ? buildTrace(current, model.describe) : undefined,
    };
  }
}

export function exploreStates(model, bounds) {
  const result = runSearch(model, bounds);
  if (!model.key || !bounds.auditKey || result.status !== "PASS") return result;
  const unpruned = runSearch({ ...model, key: undefined }, bounds);
  return { ...unpruned, keyedStates: result.states };
}

export function replayPath(model, actions) {
  return runSearch(
    model,
    { maxDepth: actions.length, maxTransitions: actions.length, maxStates: actions.length + 1 },
    actions,
  );
}

#!/usr/bin/env node
/**
 * SQLite savepoint rollback wrapper for BFS state-space exploration.
 *
 * Runs each explored path synchronously inside an in-memory SQLite savepoint
 * and rolls back in `finally`. Construct fresh service objects inside `replay`.
 *
 * Honest limit: SQLite savepoints roll back DATABASE writes ONLY. They do NOT
 * restore JS globals, filesystem files, network calls, or pending promises.
 */
export function sqliteReplay(fixture, replay) {
  const { raw } = fixture;
  if (!raw?.memory) throw new Error("sqliteReplay requires an in-memory SQLite database");

  function synchronous(value, label) {
    if (value != null && typeof value.then === "function") {
      void Promise.resolve(value).catch(() => undefined);
      throw new TypeError(`${label} must be synchronous`);
    }
    return value;
  }

  function run(actionPath) {
    raw.exec("SAVEPOINT exploration_branch");
    try {
      return synchronous(replay(fixture, actionPath), "SQLite replay");
    } finally {
      raw.exec("ROLLBACK TO exploration_branch; RELEASE exploration_branch");
    }
  }

  return {
    initial: () => run([]),
    transition: (state, action) => run([...state.path, action]),
    replay: run,
  };
}

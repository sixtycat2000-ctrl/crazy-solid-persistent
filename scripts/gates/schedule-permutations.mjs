#!/usr/bin/env node
/**
 * Deterministic async schedule permutation helper (1–4 events -> up to 24 orders).
 *
 * Use around high-risk `await` boundaries (e.g., permission check vs revoke,
 * lookup vs stop/resume) to exhaust every arrival ordering deterministically
 * instead of relying on `setTimeout` sleeps.
 */
function permutations(items) {
  if (items.length === 0) return [[]];
  return items.flatMap((item) =>
    permutations(items.filter((other) => other !== item)).map((tail) => [item, ...tail]),
  );
}

export function schedules(...events) {
  if (events.length === 0 || events.length > 4 || new Set(events).size !== events.length) {
    throw new Error("Expected one to four distinct checkpoint names");
  }
  return permutations(events).map((order) => ({
    name: order.join(" -> "),
    order,
    async run(handlers) {
      for (const event of order) {
        if (typeof handlers[event] !== "function") {
          throw new TypeError(`Missing handler for schedule event "${event}"`);
        }
        await handlers[event]();
      }
    },
  }));
}

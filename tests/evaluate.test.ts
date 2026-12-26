import { test, expect } from "vitest";
import { evaluate } from "../src/evaluate";
import { simulate } from "../src/engine";
import { scenarios } from "../src/missions";
test("same cohort for all means", () => {
  const { rows, summary, cohort } = evaluate();
  console.log(summary, cohort);
  expect(rows.flat()).toHaveLength(300);
  expect(cohort).toBeGreaterThan(0);
  for (const r of summary) expect(r.approved).toBeGreaterThanOrEqual(cohort);
}, 15000);
test("repeated runs replay identical decisions without mutating the input", () => {
  const m = scenarios[0],
    snapshot = structuredClone(m);
  const a = simulate(m, m);
  expect(a).toEqual(simulate(m, m));
  expect(m).toEqual(snapshot);
  expect(a.events.map((e) => e.from)).toEqual([
    0, 1, 2, 3, 4, 0, 1, 2, 3, 4, 0,
  ]);
  expect(a.final?.cost).toBe(160);
  expect(a.initial?.minutes).toBe(58);
});

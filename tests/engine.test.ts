import { test, expect } from "vitest";
import { scenarios, lanes, goals } from "../src/missions";
import {
  simulate,
  valid,
  normal,
  metrics,
  eligible,
  price,
  paths,
} from "../src/engine";
test("100 different manifests", () => {
  expect(new Set(scenarios.map((x) => x.title[0])).size).toBe(100);
  expect(new Set(scenarios.map((x) => x.title[1])).size).toBe(100);
  const runs = scenarios.map((m) => simulate(m, m));
  console.log(
    "first",
    runs[0].initial,
    runs[0].final,
    "approved",
    runs.filter((r) => r.final).length,
    "blocked",
    runs.flatMap((r, i) => (r.initial ? [] : [i + 1])),
  );
  expect(runs[0].final).toBeDefined();
});
for (const m of scenarios)
  test(m.title[1], () => {
    const r = simulate(m, m);
    expect(r.events.length).toBeLessThanOrEqual(11);
    expect(r.events.at(-1)?.kind).toBe(r.final ? "approved" : "stop");
    if (r.final) {
      expect(valid(m, m, r.order, r.final)).toBe(true);
      expect(r.final.path.some((e) => e.lane === r.order.block)).toBe(false);
      expect(r.alternatives).toHaveLength(3);
      if (m.incident !== 4)
        expect(r.events.some((x) => x.kind === "veto")).toBe(true);
    }
  });
test("no silent overspend or timeout", () => {
  const m = scenarios[0];
  for (const override of [{ budget: 1 }, { deadline: 1 }])
    expect(simulate(m, { ...m, ...override }).final).toBeUndefined();
});
test("audit rejects tampering and dispatch chooses optimum", () => {
  const m = scenarios[0];
  for (const goal of goals) {
    const c = { ...m, goal, incident: 4, budget: 500, deadline: 300 };
    const p = simulate(m, c).final!;
    expect(valid(m, c, normal(), { ...p, cost: 0 })).toBe(false);
    expect(valid(m, c, { ...normal(), block: p.path[0].lane }, p)).toBe(false);
    const metric = metrics[goal];
    const values = eligible(m, normal())
      .flatMap((ship) =>
        paths(0, 7, -1).map((path) => price(m, c, normal(), ship, path)),
      )
      .filter((x) => x.minutes <= 300 && x.cost <= 500);
    expect(p[metric]).toBe(Math.min(...values.map((x) => x[metric])));
  }
  expect(lanes.length).toBe(17);
});

import { scenarios, goals } from "./missions";
import { simulate } from "./engine";
export function evaluate() {
  const rows = scenarios.map((m) =>
    goals.map((goal) => {
      const r = simulate(m, { ...m, goal });
      return {
        id: m.id,
        goal,
        approved: !!r.final,
        minutes: r.final?.minutes,
        cost: r.final?.cost,
        co2: r.final?.co2,
        rounds: r.events.at(-1)!.round,
      };
    }),
  );
  const cohort = rows.filter((row) => row.every((r) => r.approved));
  const summary = goals.map((goal, i) => {
    const mean = (name: "minutes" | "cost" | "co2") =>
      cohort.length
        ? Math.round(
            (10 * cohort.reduce((total, row) => total + row[i][name]!, 0)) /
              cohort.length,
          ) / 10
        : 0;
    return {
      goal,
      approved: rows.filter((x) => x[i].approved).length,
      minutes: mean("minutes"),
      cost: mean("cost"),
      co2: mean("co2"),
    };
  });
  return { summary, cohort: cohort.length, rows };
}

import {
  lanes,
  ships,
  ports,
  goals,
  type Mission,
  type Goal,
} from "./missions";
export type Config = Pick<
  Mission,
  "deadline" | "budget" | "incident" | "goal" | "surge"
>;
export type Leg = { from: number; to: number; lane: number };
export type Plan = {
  ship: number;
  path: Leg[];
  cost: number;
  minutes: number;
  co2: number;
  miles: number;
};
export type Order = {
  block: number;
  offline: number;
  wait: number;
  toll: number;
};
export type Actor = 0 | 1 | 2 | 3 | 4;
export type Event = {
  from: Actor;
  to: Actor;
  kind: string;
  text: string[];
  round: number;
  plan?: Plan;
  order: Order;
};
export const metrics = {
  fast: "minutes",
  cheap: "cost",
  green: "co2",
} as const;
export const normal = (): Order => ({
  block: -1,
  offline: -1,
  wait: 0,
  toll: 0,
});
export const key = (p: Plan) =>
  p.ship + ":" + p.path.map((e) => e.lane).join(",");
export const route = (p: Plan) =>
  [p.path[0].from, ...p.path.map((x) => x.to)].map((i) => ports[i]).join(" → ");
export const goalNames = {
  fast: ["En hızlı", "Fastest"],
  cheap: ["En ekonomik", "Lowest cost"],
  green: ["En düşük salım", "Lowest emissions"],
};
export const incidents = [
  ["Geçit kapandı", "Lane closure"],
  ["İskelede sıra", "Dock queue"],
  ["Yeni liman harcı", "Extra port fee"],
  ["Gemi arızası", "Ship outage"],
  ["Sakin sefer", "No disruption"],
];
export const units = ["dk", "min"];
export function eligible(m: Mission, o: Order) {
  return ships.flatMap((s, i) =>
    s.capacity >= m.kg && s.gear.includes(m.gear) && i !== o.offline ? [i] : [],
  );
}
export function paths(
  from: number,
  to: number,
  block: number,
  visited = [from],
): Leg[][] {
  if (from === to) return [[]];
  const result: Leg[][] = [];
  lanes.forEach(([a, b], lane) => {
    if (lane === block || (a !== from && b !== from)) return;
    const next = from === a ? b : a;
    if (visited.includes(next)) return;
    for (const rest of paths(next, to, block, [...visited, next]))
      result.push([{ from, to: next, lane }, ...rest]);
  });
  return result;
}
export function price(
  m: Mission,
  c: Config,
  o: Order,
  ship: number,
  path: Leg[],
): Plan {
  const s = ships[ship];
  let minutes = 5 + Math.ceil(m.kg / 140) + o.wait,
    cost = s.fee + o.toll,
    co2 = 0,
    miles = 0;
  for (const leg of path) {
    const [, , d, t, w] = lanes[leg.lane];
    const resistance = 1 + c.surge * w * 0.04;
    miles += d;
    minutes += (60 * d * resistance) / s.knots + 1;
    cost += d * resistance * s.rate + t;
    co2 += d * resistance * s.co2;
  }
  return {
    ship,
    path,
    minutes: Math.ceil(minutes),
    cost: Math.ceil(cost),
    co2: Math.round(co2 * 10) / 10,
    miles,
  };
}
export const compare = (goal: Goal) => (a: Plan, b: Plan) =>
  a[metrics[goal]] - b[metrics[goal]] ||
  a.cost - b.cost ||
  a.minutes - b.minutes ||
  a.co2 - b.co2 ||
  a.ship - b.ship;
export function valid(m: Mission, c: Config, o: Order, p: Plan) {
  if (!eligible(m, o).includes(p.ship) || !p.path.length) return false;
  let at = m.stops[0],
    stop = 1;
  for (const l of p.path) {
    const edge = lanes[l.lane];
    if (
      !edge ||
      l.from !== at ||
      o.block === l.lane ||
      l.to === at ||
      !edge.slice(0, 2).includes(at) ||
      !edge.slice(0, 2).includes(l.to)
    )
      return false;
    at = l.to;
    if (at === m.stops[stop]) stop++;
  }
  const quote = price(m, c, o, p.ship, p.path);
  return (
    stop === m.stops.length &&
    at === m.stops.at(-1) &&
    quote.cost <= c.budget &&
    quote.minutes <= c.deadline &&
    quote.cost === p.cost &&
    quote.minutes === p.minutes &&
    quote.co2 === p.co2 &&
    quote.miles === p.miles
  );
}
export function disruption(i: number, p: Plan) {
  const o = normal();
  if (i === 0)
    o.block = p.path.reduce((a, b) =>
      lanes[a.lane][2] >= lanes[b.lane][2] ? a : b,
    ).lane;
  if (i === 1) o.wait = 22;
  if (i === 2) o.toll = 55;
  if (i === 3) o.offline = p.ship;
  return o;
}
type Payload = {
  order: Order;
  ships?: number[];
  routes?: Leg[][];
  plan?: Plan;
  options?: Plan[];
};
type Envelope = { from: Actor; to: Actor; data: Payload };
export function simulate(m: Mission, c: Config) {
  const events: Event[] = [],
    queue: Envelope[] = [];
  let round = 1,
    initial: Plan | undefined,
    final: Plan | undefined,
    alternatives: Plan[] = [],
    nearest: Plan | undefined,
    checked = 0,
    order = normal();
  const send = (
    from: Actor,
    to: Actor,
    kind: string,
    text: string[],
    data: Payload,
  ) => {
    events.push({
      from,
      to,
      kind,
      text,
      round,
      plan: data.plan,
      order: data.order,
    });
    if (kind !== "approved" && kind !== "stop") queue.push({ from, to, data });
  };
  const dispatch = (o: Order) =>
    send(
      0,
      1,
      "dispatch",
      [
        ports[m.stops[0]] +
          " → " +
          ports[m.stops.at(-1)!] +
          ". " +
          m.kg +
          " kg için " +
          c.deadline +
          " dk ve " +
          c.budget +
          " kredi sınırımız var. Uygun gemileri bul.",
        ports[m.stops[0]] +
          " → " +
          ports[m.stops.at(-1)!] +
          ". Find ships for " +
          m.kg +
          " kg within " +
          c.deadline +
          " min and " +
          c.budget +
          " credits.",
      ],
      { order: o },
    );
  function coordinator({ from, data: d }: Envelope) {
    if (from === 4 && d.plan) {
      if (round === 1 && c.incident !== 4) {
        round = 2;
        order = d.order;
        send(
          0,
          1,
          "retry",
          [
            "Planı yeni koşulla baştan hesaplayalım. Limitleri aşmayın.",
            "Replan under the new condition. Keep both limits.",
          ],
          { order },
        );
      } else {
        final = d.plan;
        const name = ships[final.ship].name;
        send(
          0,
          4,
          "approved",
          [
            name + " ile sefer onaylandı. " + route(final) + ".",
            name + " cleared to sail. " + route(final) + ".",
          ],
          d,
        );
      }
    } else {
      send(
        0,
        4,
        "stop",
        nearest
          ? [
              "Seferi durdurdum. En yakın seçenek için " +
                Math.max(0, nearest.minutes - c.deadline) +
                " dk ve " +
                Math.max(0, nearest.cost - c.budget) +
                " kredi ek izin gerekli.",
              "Sailing held. Closest option needs " +
                Math.max(0, nearest.minutes - c.deadline) +
                " extra minutes and " +
                Math.max(0, nearest.cost - c.budget) +
                " extra credits.",
            ]
          : [
              "Uygun gemi veya geçit kalmadı. Koşulları değiştir.",
              "No eligible ship or path. Change conditions.",
            ],
        d,
      );
    }
  }
  function fleet({ data: d }: Envelope) {
    const available = eligible(m, d.order);
    if (!available.length)
      return send(
        1,
        0,
        "empty",
        [
          "Yük ve donanım koşullarını karşılayan gemi kalmadı.",
          "No available ship meets the load and equipment requirements.",
        ],
        d,
      );
    const names = available.map((i) => ships[i].name).join(", ");
    send(
      1,
      2,
      "fleet",
      [
        "Yükü taşıyabilecek gemiler: " +
          names +
          ". Açık geçitleri kontrol eder misin?",
        "Eligible ships: " + names + ". Check the open lanes.",
      ],
      { ...d, ships: available },
    );
  }
  function navigator({ data: d }: Envelope) {
    let routes: Leg[][] = [[]];
    for (let k = 1; k < m.stops.length; k++) {
      const legs = paths(m.stops[k - 1], m.stops[k], d.order.block);
      routes = routes.flatMap((a) => legs.map((b) => a.concat(b)));
    }
    const label = m.stops.map((i) => ports[i]).join(" → ");
    send(
      2,
      3,
      "routes",
      [
        label +
          " için " +
          routes.length +
          " yol buldum. Dalga seviyesi " +
          c.surge +
          ". Maliyetleri karşılaştır.",
        routes.length +
          " routes for " +
          label +
          ". Wave level " +
          c.surge +
          ". Compare quotes.",
      ],
      { ...d, routes },
    );
  }
  function analyst({ data: d }: Envelope) {
    const all = d.ships!.flatMap((i) =>
      d.routes!.map((r) => price(m, c, d.order, i, r)),
    );
    checked += all.length;
    const ok = all.filter((p) => p.minutes <= c.deadline && p.cost <= c.budget);
    const penalty = (p: Plan) =>
      Math.max(0, p.minutes / c.deadline - 1) +
      Math.max(0, p.cost / c.budget - 1);
    nearest = undefined;
    alternatives = [];
    if (!ok.length) {
      nearest = all.sort((a, b) => penalty(a) - penalty(b))[0];
      return send(
        3,
        0,
        "decline",
        [
          all.length + " teklifin hiçbiri iki sınıra birden uymuyor.",
          "None of the " + all.length + " quotes meet both limits.",
        ],
        d,
      );
    }
    const best = ok.sort(compare(c.goal))[0];
    alternatives = goals.map((g) =>
      ok.reduce((a, b) => (compare(g)(a, b) <= 0 ? a : b)),
    );
    if (round === 1) initial = best;
    const name = ships[best.ship].name;
    send(
      3,
      4,
      "quote",
      [
        ok.length +
          " teklif uygun. " +
          goalNames[c.goal][0] +
          " seçenek " +
          name +
          " ile " +
          best.minutes +
          " dk, " +
          best.cost +
          " kredi. Kontrol sende.",
        ok.length +
          " feasible quotes. " +
          goalNames[c.goal][1] +
          " option: " +
          name +
          ", " +
          best.minutes +
          " min, " +
          best.cost +
          " credits. Please audit.",
      ],
      { order: d.order, plan: best },
    );
  }
  function auditor({ data: d }: Envelope) {
    const p = d.plan!;
    if (!valid(m, c, d.order, p)) throw Error("Invalid plan");
    if (round === 1 && c.incident !== 4) {
      const updated = disruption(c.incident, p);
      const lane = lanes[updated.block],
        reason = lane
          ? ports[lane[0]] + " ↔ " + ports[lane[1]]
          : c.incident === 1
            ? "+22 " + units[0]
            : c.incident === 2
              ? "+55"
              : ships[p.ship].name;
      send(
        4,
        0,
        "veto",
        [
          incidents[c.incident][0] +
            " · " +
            reason +
            ". İlk teklifi durdurdum. Yeni plan gerekli.",
          incidents[c.incident][1] +
            " · " +
            reason.replace("dk", "min") +
            ". First proposal paused. Replan.",
        ],
        { order: updated, plan: p },
      );
    } else
      send(
        4,
        0,
        "pass",
        [
          "Kapasite, rota, süre ve bütçeyi doğruladım. " +
            (c.deadline - p.minutes) +
            " dk ve " +
            (c.budget - p.cost) +
            " kredi payımız var.",
          "Capacity, route, time and cost verified. Margin: " +
            (c.deadline - p.minutes) +
            " min and " +
            (c.budget - p.cost) +
            " credits.",
        ],
        d,
      );
  }
  const actors = [coordinator, fleet, navigator, analyst, auditor];
  dispatch(order);
  while (queue.length) {
    if (events.length > 14) throw Error("Loop");
    const message = queue.shift()!;
    actors[message.to](message);
  }
  return { events, initial, final, alternatives, nearest, checked, order };
}

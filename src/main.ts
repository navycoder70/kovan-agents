import "./style.css";
import { avatar, icon, team } from "./art";
import {
  scenarios,
  ports,
  goals,
  categories,
  ships,
  equipment,
} from "./missions";
import {
  simulate,
  route,
  goalNames,
  incidents,
  units,
  type Config,
  type Plan,
} from "./engine";
import { ocean } from "./map";

const $ = <T extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<T>(s)!;
const params = new URLSearchParams(location.search);
function read(k: string) {
  try {
    return localStorage.getItem("kovan:" + k);
  } catch {
    return null;
  }
}
function save(k: string, v: string) {
  try {
    localStorage.setItem("kovan:" + k, v);
  } catch {
    /* session only */
  }
}
let lang = (params.get("lang") || read("lang")) === "en" ? 1 : 0;
const t = (a: string, b: string) => (lang ? b : a);
const digits = (n: number) => String(n).padStart(2, "0");
const num = (k: string, def: number, low: number, high: number) => {
  const v = Number(params.get(k));
  return params.has(k) && Number.isInteger(v) && v >= low && v <= high
    ? v
    : def;
};
let mission =
  scenarios[num("id", Number(read("id")) || 1, 1, 100) - 1] || scenarios[0];
function defaults(): Config {
  const { budget, deadline, goal, incident, surge } = mission;
  return { budget, deadline, goal, incident, surge };
}
let config = defaults();
config.budget = num("budget", config.budget, 20, 800);
config.deadline = num("deadline", config.deadline, 15, 500);
config.surge = num("surge", config.surge, 0, 3);
config.incident = num("incident", config.incident, 0, 4);
config.goal = goals.find((x) => params.get("goal") === x) || config.goal;
let result = simulate(mission, config),
  step = 0,
  timer = 0,
  speed = 1,
  wasPlaying = false;
const seen = new Set(
  (read("seen") || "")
    .split(",")
    .map(Number)
    .filter((i) => scenarios[i - 1]),
);
const modal = $<HTMLDialogElement>("dialog");
const ended = () => step === result.events.length - 1;
const event = () => result.events[step];
const btn = (id: string, label: string, ico = "", cls = "") =>
  `<button data-act="${id}" class="${cls}">${ico ? icon(ico) : ""}${label}</button>`;
const square = (id: string, ico: string, label: string) =>
  `<button data-act="${id}" class="square" aria-label="${label}" title="${label}">${icon(ico)}</button>`;
const routeLabel = () => mission.stops.map((i) => ports[i]).join(" → ");
const summary = (p: Plan) =>
  ships[p.ship].name +
  " · " +
  p.minutes +
  " " +
  units[lang] +
  " · " +
  p.cost +
  " " +
  t("kredi", "credits") +
  " · " +
  p.co2 +
  " kg CO₂";
const labels = () => [
  t("Operasyon", "Operations"),
  t("Senaryolar", "Scenarios"),
  t("Sonuçlar", "Results"),
];
function head() {
  document.documentElement.lang = t("tr", "en");
  $("header").innerHTML =
    `<div class="wrap nav"><div class="brand"><img width="39" alt="" src="./mark.svg">Kovan<span>LAB</span></div>
 <nav>${["map", "grid", "bars"].map((x, i) => btn(["home", "library", "stats"][i], labels()[i], x, i ? "" : "selected")).join("")}</nav>
 <div class="tools">${btn("library", seen.size + " / 100", "check", "count")}${btn("lang", t("EN", "TR"))}${square("about", "info", t("Nasıl çalışır?", "How it works"))}</div></div>`;
}
function render() {
  head();
  const m = mission;
  $("main").className = "wrap";
  $("main").innerHTML =
    `<div class="top"><div><div class="over">${t("SENARYO", "SCENARIO")} ${digits(m.id)} <span>/ 100</span><b>•</b> ${categories[Math.floor((m.id - 1) / 10)][lang]}</div>
 <h1>${m.title[lang]}</h1><div class="subtitle">${routeLabel()} <span>·</span> ${equipment[m.gear][lang]}</div></div>
 <div class="controls">${square("prev", "prev", t("Önceki", "Previous"))}${square("next", "next", t("Sonraki", "Next"))}${btn("edit", t("Koşulları değiştir", "Edit conditions"), "settings", "outline")}${square("share", "link", t("Bağlantıyı kopyala", "Copy link"))}</div></div>
 <div class="layout"><div class="left">
 <section class="canvas card">
 <div class="strip">${[
   ["box", t("Yük", "Cargo"), m.kg + " kg"],
   ["clock", t("Süre sınırı", "Deadline"), config.deadline + " " + units[lang]],
   ["coin", t("Bütçe", "Budget"), config.budget + " " + t("kredi", "credits")],
   ["bolt", t("Öncelik", "Priority"), goalNames[config.goal][lang]],
 ]
   .map(
     ([i, x, v]) =>
       `<div><i>${icon(i)}</i><div><small>${x}</small><strong>${v}</strong></div></div>`,
   )
   .join("")}</div>
 <div id="ocean"></div><div id="transport"></div></section>
 <section id="verdict" class="card"></section></div>
 <section class="card agents"><div class="sectionHead"><h2>${icon("chat")}${t("Ajan iletişimi", "Agent channel")}</h2><span id="status"></span></div>
 <div class="people">${team.map((a, i) => `<button style="--ink:${a[1]}" data-act="actor-${i}">${avatar(i)}<b>${a[0]}</b><small>${a[lang + 2]}</small></button>`).join("")}</div>
 <div class="feedLabel"><span>${t("MESAJ AKIŞI", "MESSAGES")}</span><span id="round"></span></div>
 <div id="feed" role="log"></div>
 <div class="trace">${btn("trace", t("Karar günlüğü", "Decision log"), "bars")}${btn("export", "JSON", "down")}</div></section>
 </div><footer><span>${t("Kurgusal ada ağı · Yerel, kural tabanlı simülasyon", "Fictional islands · Local rule-based simulation")}</span>
 <a href="https://github.com/navycoder70/kovan-agents">GitHub ↗</a></footer>`;
  draw();
}
function draw() {
  const e = event(),
    done = ended(),
    plan = done
      ? result.final
      : e.round === 2 && e.kind === "retry"
        ? undefined
        : e.plan;
  const block = e.order.block;
  const mapKey = [
    mission.id,
    step,
    lang,
    config.goal,
    config.incident,
    config.budget,
    config.deadline,
    config.surge,
  ].join("/");
  if ($("#ocean").dataset.key !== mapKey) {
    $("#ocean").dataset.key = mapKey;
    $("#ocean").innerHTML =
      ocean(
        mission,
        plan,
        block,
        done &&
          !!plan &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches,
        lang,
      ) +
      `<div class="weather">${icon("wave")}${t("Dalga", "Waves")} ${config.surge}/3</div><div class="incident ${e.kind === "veto" || e.round === 2 ? "alert" : ""}">${icon("flag")}${e.round === 2 || e.kind === "veto" || config.incident === 4 ? incidents[config.incident][lang] : t("İlk plan", "Initial plan")}</div>`;
  }
  const transport = $("#transport");
  if (document.activeElement?.id !== "seek" || timer || ended())
    transport.innerHTML = `<div class="playback">${btn("toggle", timer ? t("Duraklat", "Pause") : done ? t("Yeniden izle", "Replay") : step ? t("Devam et", "Resume") : t("Başlat", "Start"), timer ? "pause" : done ? "reset" : "play", "primary")}${square("step", "step", t("Tek adım", "Single step"))}${square("reset", "reset", t("Başa sar", "Rewind"))}
 <input aria-label="${t("Mesaj sırası", "Message position")}" type="range" min="0" max="${result.events.length - 1}" value="${step}" id="seek">
 <span>${digits(step + 1)} / ${digits(result.events.length)}</span>${btn("speed", speed + "×", "", "speed")}</div>`;
  else {
    $("#transport span").textContent =
      digits(step + 1) + " / " + digits(result.events.length);
    $("#transport .primary").innerHTML = icon("play") + t("Devam et", "Resume");
  }
  $("#status").innerHTML =
    `<span class="status ${timer ? "live" : ""}">${timer ? t("Çalışıyor", "Running") : done ? t("Bitti", "Done") : t("Bekliyor", "Paused")}</span>`;
  $("#round").textContent = t("Tur ", "Round ") + e.round;
  document.querySelectorAll(".people button").forEach((el, i) => {
    el.classList.toggle("speaking", e.from === i);
    el.classList.toggle("receiving", e.to === i);
  });
  const feed = $("#feed");
  feed.innerHTML =
    result.events
      .slice(0, step + 1)
      .map((entry, i) => {
        const a = team[entry.from],
          b = team[entry.to];
        return `<article class="${entry.kind} ${step === i ? "new" : ""}"><div class="face">${avatar(entry.from)}</div><div><div class="sender"><b style="color:${a[1]}">${a[0]}</b> → ${b[0]} <small>#${digits(i + 1)}</small></div><p>${entry.text[lang]}</p></div></article>`;
      })
      .join("") +
    (timer
      ? `<div class="typing">${team[e.to][0]} ${t("sırada", "up next")}<span>•••</span></div>`
      : "");
  feed.scrollTop = feed.scrollHeight;
  const held = done && !plan;
  const title = done
    ? held
      ? t("Sefer durduruldu", "Sailing held")
      : t("Sefer onaylandı", "Sailing approved")
    : e.kind === "veto"
      ? t("Yeni rota gerekiyor", "Replanning required")
      : plan
        ? t("Rota önerisi", "Proposed route")
        : e.round === 2
          ? t("İkinci plan", "Revised plan")
          : t("Görev", "Mission");
  const desc = held
    ? e.text[lang]
    : plan
      ? route(plan)
      : t(
          mission.kg +
            " kg yükü " +
            routeLabel() +
            " hattında taşı. Süre ve bütçe sınırlarını koru.",
          "Move " +
            mission.kg +
            " kg via " +
            routeLabel() +
            ". Stay within the deadline and budget.",
        );
  $("#verdict").innerHTML =
    `<div class="decision"><div><strong>${title}</strong><p>${desc}</p>${plan ? "<b>" + summary(plan) + "</b>" : ""}</div>${btn(done ? "trace" : "edit", done ? t("Kararı incele", "Review") : t("Müdahale et", "Intervene"), done ? "next" : "settings", "soft")}</div>`;
}
function stop() {
  clearInterval(timer);
  timer = 0;
}
function play() {
  stop();
  if (ended()) step = 0;
  timer = window.setInterval(advance, 3100 / speed);
  draw();
}
function advance() {
  if (!ended()) step++;
  if (ended()) {
    stop();
    seen.add(mission.id);
    save("seen", [...seen].join(","));
    head();
  }
  draw();
}
function sync() {
  const args = new URLSearchParams({
    lang: t("tr", "en"),
    id: String(mission.id),
  });
  for (const [k, v] of Object.entries(config)) args.set(k, String(v));
  history.replaceState(null, "", "?" + args);
  save("id", String(mission.id));
}
function start(id: number, custom?: Config) {
  stop();
  wasPlaying = false;
  modal.close();
  mission = scenarios[(id + 99) % 100];
  config = custom || defaults();
  result = simulate(mission, config);
  step = 0;
  sync();
  render();
  play();
  window.scrollTo(0, 0);
}
function show(title: string, body: string) {
  if (!modal.open) {
    wasPlaying = !!timer;
    stop();
    modal.showModal();
  }
  modal.innerHTML = `<div class="modalhead"><h2>${title}</h2>${square("close", "close", t("Kapat", "Close"))}</div><div class="content">${body}</div>`;
  modal.scrollTop = 0;
  modal.querySelector("button")?.focus();
}
function close() {
  modal.close();
  if (wasPlaying) play();
  else draw();
  wasPlaying = false;
}
const options = (names: string[], selected: number) =>
  names
    .map(
      (n, i) =>
        `<option value="${i}" ${selected === i ? "selected" : ""}>${n}</option>`,
    )
    .join("");
function edit() {
  const c = config;
  show(
    t("Koşulları değiştir", "Edit conditions"),
    `<h3>${mission.title[lang]}</h3><p>${routeLabel()} · ${mission.kg} kg</p><form id="conditions">
 <label>${t("Bütçe (kredi)", "Budget (credits)")}<input type="number" required min="20" max="800" name="budget" value="${c.budget}"></label>
 <label>${t("Süre sınırı (dk)", "Deadline (min)")}<input type="number" required min="15" max="500" name="deadline" value="${c.deadline}"></label>
 <label>${t("Öncelik", "Priority")}<select name="goal">${options(
   goals.map((g) => goalNames[g][lang]),
   goals.indexOf(c.goal),
 )}</select></label>
 <label>${t("İlk tekliften sonra", "After first quote")}<select name="incident">${options(
   incidents.map((x) => x[lang]),
   c.incident,
 )}</select></label>
 <label>${t("Dalga seviyesi", "Wave level")}<select name="surge">${options(["0", "1", "2", "3"], c.surge)}</select></label>
 <p>${t("Yeni koşullarla planlama ilk adımdan başlar.", "Changing conditions starts a new planning run.")}</p>
 <button type="submit" class="primary">${icon("play")}${t("Yeniden planla", "Replan")}</button><button type="button" data-act="default">${t("Varsayılanları yükle", "Restore defaults")}</button></form>`,
  );
  $("#conditions").onsubmit = (ev) => {
    ev.preventDefault();
    const d = new FormData(ev.currentTarget as HTMLFormElement);
    start(mission.id, {
      budget: Number(d.get("budget")),
      deadline: Number(d.get("deadline")),
      goal: goals[Number(d.get("goal"))],
      incident: Number(d.get("incident")),
      surge: Number(d.get("surge")),
    });
  };
}
function library() {
  show(
    t("100 senaryo", "100 scenarios"),
    `<div class="filters"><input id="search" placeholder="${t("Görev veya ada ara", "Search missions or ports")}"><select aria-label="${t("Kategori", "Category")}" id="category">${options([t("Tüm kategoriler", "All categories"), ...categories.map((c) => c[lang])], 0)}</select></div><div class="items"></div>`,
  );
  function list() {
    const q = $<HTMLInputElement>("#search").value.toLocaleLowerCase(
      t("tr", "en"),
    );
    const c = Number($<HTMLSelectElement>("#category").value);
    $(".items").innerHTML =
      scenarios
        .filter(
          (m) =>
            (!c || Math.ceil(m.id / 10) === c) &&
            [m.title[lang], m.id, ...m.stops.map((i) => ports[i])]
              .join(" ")
              .toLocaleLowerCase(t("tr", "en"))
              .includes(q),
        )
        .map(
          (m) =>
            `<button class="item" data-act="case-${m.id}"><span>${digits(m.id)}</span><div>${m.title[lang]}<small>${m.stops.map((i) => ports[i]).join(" → ")} · ${m.kg} kg</small></div>${icon(seen.has(m.id) ? "check" : "next")}</button>`,
        )
        .join("") || t("Eşleşme yok", "No matches");
  }
  $("#search").oninput = list;
  $("#category").onchange = list;
  list();
}
function review() {
  const r = result;
  let html = `<h3>${mission.title[lang]}</h3><p>${routeLabel()} · ${r.checked} ${t("teklif değerlendirildi", "quotes evaluated")}</p>`;
  function row(p: Plan, title: string) {
    return `<div class="report"><b>${title}</b><p>${route(p)}</p>${summary(p)}</div>`;
  }
  if (r.initial) html += row(r.initial, t("İlk teklif", "First proposal"));
  html += r.final
    ? row(r.final, t("Onaylanan plan", "Approved plan"))
    : "<p>" + r.events.at(-1)!.text[lang] + "</p>";
  if (r.nearest)
    html +=
      row(
        r.nearest,
        t("Limit dışı en yakın teklif", "Closest infeasible quote"),
      ) +
      btn(
        "relax",
        t("Gerekli limitlerle yeniden dene", "Retry with adjusted limits"),
        "settings",
        "soft",
      );
  if (r.alternatives.length)
    html +=
      "<h3>" +
      t("Son turdaki en iyi teklifler", "Best quotes in the last round") +
      "</h3>" +
      r.alternatives.map((p, i) => row(p, goalNames[goals[i]][lang])).join("");
  html +=
    "<h3>" +
    t("Mesaj geçmişi", "Message history") +
    "</h3>" +
    r.events
      .map(
        (e, i) =>
          `<section class="log"><b>${digits(i + 1)} · ${team[e.from][0]} → ${team[e.to][0]}</b><p>${e.text[lang]}</p></section>`,
      )
      .join("");
  show(
    t("Karar günlüğü", "Decision log"),
    html + btn("export", t("JSON indir", "Download JSON"), "down", "primary"),
  );
}
function stats() {
  show(
    t("Sonuçlar", "Results"),
    btn(
      "compare",
      t(
        "100 senaryoda 3 önceliği karşılaştır",
        "Compare 3 priorities on 100 scenarios",
      ),
      "bars",
      "primary",
    ) +
      `<h3>${seen.size} / 100 ${t("senaryo izlendi", "scenarios watched")}</h3><progress max="100" value="${seen.size}"></progress><p>${t("İzleme bilgisi yalnızca bu tarayıcıya kaydedilir.", "Viewing history is saved in this browser only.")}</p>` +
      categories
        .map(
          (x, i) =>
            `<div class="stat">${x[lang]} <b>${[...seen].filter((j) => Math.ceil(j / 10) === i + 1).length} / 10</b></div>`,
        )
        .join("") +
      btn("unseen", t("Sıradaki senaryo", "Next scenario"), "next", "primary") +
      btn("trace", t("Mevcut planı incele", "Review current plan")),
  );
}
function about() {
  show(
    t("Kovan nasıl çalışır?", "How Kovan works"),
    `<p>${t("Beş yazılım ajanı aynı mesaj kuyruğunda çalışır. Önce bir taşıma planı çıkarırlar. Vera bir aksaklık bildirirse ekip ikinci bir plan hesaplar. Koşulları değiştirerek sonucu karşılaştır.", "Five software agents share a message queue. They propose a sailing plan. If Vera reports a disruption, the team computes a second plan. Change conditions to compare outcomes.")}</p><p>${t("Rotalar, teklifler ve kararlar tarayıcıda hesaplanır. Mesajlar hesaplanan verilere göre şablonlardan oluşur. Harici dil modeli kullanılmaz. Süreler, salım ve maliyetler örnek değerlerdir.", "Routes, bids and decisions are computed locally. Messages use templates with computed values. No external language model is used. All times, emissions and prices are illustrative.")}</p>` +
      team
        .map(
          (a, i) =>
            `<div class="bio">${avatar(i)}<div><b>${a[0]} · ${a[2 + lang]}</b><p>${a[4 + lang]}</p></div></div>`,
        )
        .join("") +
      "<h3>" +
      t("Filo", "Fleet") +
      "</h3>" +
      ships
        .map(
          (s) =>
            `<p>${s.name} · ${s.capacity} kg · ${s.knots} kn · ${s.gear.map((g) => equipment[g][lang]).join(", ")}</p>`,
        )
        .join(""),
  );
}
async function act(id: string) {
  const [verb, n] = id.split("-");
  switch (verb) {
    case "lang":
      lang = 1 - lang;
      save("lang", t("tr", "en"));
      sync();
      render();
      break;
    case "toggle":
      if (timer) {
        stop();
        draw();
      } else play();
      break;
    case "speed":
      speed = speed === 1 ? 2 : speed === 2 ? 4 : 1;
      if (timer) play();
      else draw();
      break;
    case "step":
      stop();
      advance();
      break;
    case "reset":
      stop();
      step = 0;
      draw();
      break;
    case "prev":
      start(mission.id - 1);
      break;
    case "next":
      start(mission.id + 1);
      break;
    case "case":
      start(Number(n));
      break;
    case "default":
      start(mission.id);
      break;
    case "relax":
      if (result.nearest)
        start(mission.id, {
          ...config,
          deadline: Math.max(config.deadline, result.nearest.minutes),
          budget: Math.max(config.budget, result.nearest.cost),
        });
      break;
    case "unseen":
      start(scenarios.find((m) => !seen.has(m.id))?.id || 1);
      break;
    case "home":
      window.scrollTo(0, 0);
      break;
    case "trace":
      review();
      break;
    case "actor": {
      const a = team[Number(n)];
      show(
        a[0] + " · " + a[lang + 2],
        `<div class="bio">${avatar(Number(n))}<p>${a[4 + lang]}</p></div>` +
          result.events
            .slice(0, step + 1)
            .filter((e) => e.to === Number(n) || e.from === Number(n))
            .map(
              (e) =>
                '<div class="report">' +
                team[e.from][0] +
                " → " +
                team[e.to][0] +
                "<p>" +
                e.text[lang] +
                "</p></div>",
            )
            .join(""),
      );
      break;
    }
    case "close":
      close();
      break;
    case "edit":
      edit();
      break;
    case "library":
      library();
      break;
    case "stats":
      stats();
      break;
    case "about":
      about();
      break;
    case "share":
      sync();
      try {
        await navigator.clipboard.writeText(location.href);
        $("#notice").textContent = t(
          "Senaryo bağlantısı kopyalandı",
          "Scenario link copied",
        );
        setTimeout(() => ($("#notice").textContent = ""), 2500);
      } catch {
        prompt(t("Bağlantı", "Link"), location.href);
      }
      break;
    case "compare":
      compareRuns();
      break;
    case "dataset":
    case "export": {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob(
          [
            JSON.stringify(
              verb === "dataset"
                ? batch
                : { version: 1, mission, config, result },
              null,
              2,
            ),
          ],
          { type: "application/json" },
        ),
      );
      a.download =
        verb === "dataset" ? "kovan-300.json" : "kovan-" + mission.id + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      break;
    }
  }
}
document.addEventListener("click", (ev) => {
  const el = (ev.target as Element).closest<HTMLElement>("[data-act]");
  if (el) void act(el.dataset.act!);
});
document.addEventListener("input", (ev) => {
  const target = ev.target as HTMLInputElement;
  if (target.id === "seek") {
    stop();
    step = Number(target.value);
    if (ended()) advance();
    else draw();
    $("#seek").focus({ preventScroll: true });
  }
});
modal.addEventListener("cancel", (ev) => {
  ev.preventDefault();
  close();
});
render();
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) play();

let batch: ReturnType<typeof import("./evaluate").evaluate> | undefined;
function compareRuns() {
  const title = t("300 seferlik karşılaştırma", "300-run comparison");
  const display = () => {
    if (!batch) return;
    const { summary: totals, cohort } = batch;
    const metrics = ["minutes", "cost", "co2"] as const;
    show(
      title,
      "<p>" +
        t(
          "Her senaryo varsayılan limitlerle üç defa çalıştırıldı. Önceliğe göre ilk teklif değiştiği için kapanan geçit veya arızalanan gemi de değişebilir.",
          "Every scenario ran under three priorities with its default limits. Closures and outages depend on the first proposal and can differ by priority.",
        ) +
        "</p><h3>" +
        t("Onaylanan seferler", "Approved sailings") +
        "</h3>" +
        totals
          .map(
            (row) =>
              '<div class="stat">' +
              goalNames[row.goal][lang] +
              "<b>" +
              row.approved +
              " / 100</b></div>",
          )
          .join("") +
        "<p>" +
        t(
          "Ortalamalar her üç öncelikte de onaylanan " +
            cohort +
            " ortak görev üzerinden hesaplandı. Kısa çubuk daha düşük değeri gösterir.",
          "Averages cover the " +
            cohort +
            " scenarios approved under all three priorities. Shorter bars indicate lower values.",
        ) +
        "</p>" +
        metrics
          .map(
            (name, index) =>
              "<h3>" +
              [
                t("Süre (dk)", "Time (min)"),
                t("Maliyet (kredi)", "Cost (credits)"),
                t("Salım (kg CO₂)", "Emissions (kg CO₂)"),
              ][index] +
              "</h3>" +
              totals
                .map(
                  (r, i) =>
                    '<div class="meter"><span>' +
                    goalNames[r.goal][lang] +
                    '</span><div><i style="background:' +
                    team[i + 1][1] +
                    ";width:" +
                    (r[name] / Math.max(...totals.map((x) => x[name]))) * 100 +
                    '%"></i></div><b>' +
                    r[name] +
                    "</b></div>",
                )
                .join(""),
          )
          .join("") +
        btn(
          "dataset",
          t("300 sonucu indir", "Download all 300 results"),
          "down",
          "primary",
        ),
    );
  };
  if (batch) return display();
  show(
    title,
    '<p id="waiting">' +
      t("Üç öncelik hesaplanıyor…", "Evaluating three priorities…") +
      "</p>",
  );
  const worker = new Worker(new URL("./worker.ts", import.meta.url), {
    type: "module",
  });
  const pane = $("#waiting");
  worker.onmessage = (ev) => {
    batch = ev.data;
    worker.terminate();
    if (modal.open && pane.isConnected) display();
  };
  worker.onerror = () => {
    pane.textContent = t(
      "Hesaplama başlatılamadı.",
      "Could not start evaluation.",
    );
    worker.terminate();
  };
}

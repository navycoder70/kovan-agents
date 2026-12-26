export const team = [
  [
    "Mira",
    "#7951d9",
    "Koordinatör",
    "Coordinator",
    "Teslim koşullarını tanımlar. Son onayı verir veya seferi durdurur.",
    "Sets the brief and either releases or holds the sailing.",
  ],
  [
    "Bora",
    "#00836c",
    "Filo",
    "Fleet",
    "Yükü taşıyabilen gemileri kapasite ve donanıma göre seçer.",
    "Checks capacity, cargo handling and ship availability.",
  ],
  [
    "Lina",
    "#1662cc",
    "Rota",
    "Navigation",
    "Açık hatlarda her iki zorunlu durak arasındaki döngüsüz yolları bulur.",
    "Enumerates simple routes between required ports over open lanes.",
  ],
  [
    "Efe",
    "#ba5a06",
    "Analist",
    "Analyst",
    "Süre, maliyet ve salımı hesaplar. Limitleri aşan teklifleri eler.",
    "Calculates time, price and emissions and removes infeasible options.",
  ],
  [
    "Vera",
    "#c43666",
    "Denetçi",
    "Auditor",
    "Teklifi tekrar hesaplar. Aksaklık çıkarsa yeni bir plan ister.",
    "Recomputes the quote and requests a new plan when conditions change.",
  ],
];
export function avatar(i: number) {
  const color = team[i][1];
  return `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="16" fill="${color}" opacity=".13"/><path d="M24 16V8" stroke="${color}" stroke-width="2"/><circle cx="24" cy="8" r="3" fill="${color}"/><rect x="5" y="22" width="38" height="9" rx="4" fill="${color}"/><rect x="9" y="14" width="30" height="24" rx="${[10, 6, 12, 7, 11][i]}" fill="white" stroke="${color}" stroke-width="2.5"/><rect x="12" y="19" width="24" height="14" rx="7" fill="#152c43"/><path d="${["M19 24v4M29 24v4", "M17 25h4m6 0h4", "M17 27q2-5 4 0m6 0q2-5 4 0", "M19 25v2m10-2v2", "M17 24l4 2m6 0 4-2"][i]}" fill="none" stroke="#8ff8ff" stroke-width="2.6" stroke-linecap="round"/></svg>`;
}
const icons: Record<string, string> = {
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  map: "M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16M15 5v16",
  bars: "M4 20V9m8 11V4m8 16v-7",
  next: "M9 5l7 7-7 7",
  prev: "M15 5l-7 7 7 7",
  play: "M6 4l14 8-14 8Z",
  step: "M4 5l11 7-11 7ZM19 5v14",
  pause: "M8 5v14M16 5v14",
  reset: "M3 4v7h7M3 11a9 9 0 1 1 2 7",
  settings: "M3 7h6m4 0h8M3 17h10m4 0h4M9 4v6h4V4zM13 14v6h4v-6z",
  clock: "M12 2a10 10 0 1 0 .1 0M12 6v6l4 2",
  coin: "M12 2a10 10 0 1 0 .1 0M15 9a3 3 0 1 0-3 3 3 3 0 1 1-3 3m3-10v2m0 10v2",
  box: "M3 7l9-5 9 5-9 5zM3 7v10l9 5 9-5V7m-9 5v10M7 5l9 5",
  chat: "M3 5q0-2 2-2h14q2 0 2 2v11q0 2-2 2H9l-6 4ZM7 9h10M7 13h7",
  check: "M4 12l5 5L20 6",
  close: "M5 5l14 14M5 19L19 5",
  bolt: "M14 2L4 14h7l-1 8 10-12h-7Z",
  link: "M9 15l6-6m-4-3 2-2a5 5 0 0 1 7 7l-2 2M6 11l-2 2a5 5 0 0 0 7 7l2-2",
  down: "M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5",
  info: "M12 2a10 10 0 1 0 .1 0M12 11v6M12 7v.2",
  flag: "M5 22V3q4-2 8 0t7 0v10q-4 2-7 0t-8 0",
  wave: "M2 8q3-4 6 0t7 0 7 0M2 15q3-4 6 0t7 0 7 0",
};
export const icon = (name: string) =>
  '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  icons[name] +
  '"/></svg>';

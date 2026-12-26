import { points, lanes, ports, type Mission } from "./missions";
import { type Plan } from "./engine";
const tree = (x: number, y: number, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="8" ry="3" fill="#528541" opacity=".45"/><path d="M0 0v-10" stroke="#765337" stroke-width="3"/><path d="M0 -31L-10 -6Q0 -2 10 -6Z" fill="#107e61"/><path d="M0 -31L-10 -6L0 -5Z" fill="#30ab63"/><path d="M0 -32L-8 -14L0 -12Z" fill="#61c66c"/></g>`;
function house(x: number, y: number, roof: string, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})">
<path fill="#d69b64" d="M-16 -18L0 -13 0 2 -16 -3Z"/><path fill="#fff6d9" d="M0 2V-13L9-24 18-17V-3Z"/><path d="M-20 -19L-10 -30 10 -25 -1 -13Z" fill="${roof}"/><path d="M-1 -13L10 -25 20 -17" stroke="#983d30" stroke-width="3" fill="none"/><path d="M6 0v-10l6-1v10M-12 -12v6l6 2v-6" fill="#345167"/></g>`;
}
const tower = `<g transform="translate(-6 1)"><path fill="#fffdf0" d="M-12 1L-7-44H7L12 1Q0 6 -12 1"/><path fill="#ed5941" d="M-8 -36Q0 -33 8 -36L9 -25Q0 -21 -9 -25ZM-10 -14Q0 -10 10 -14L11 -4Q0 0 -11 -4"/><path d="M-12 1L-7 -44H-2L-4 4Z" fill="#2f3969" opacity=".2"/><path fill="#284963" d="M-11 -45h22v5h-22zm3 0v-12h16v12ZM-3 3v-10h6V3"/><path fill="#ffdb74" d="M-5 -46v-9H5v9Z"/><path d="M-11 -57L0 -66 11 -57Z" fill="#f26142"/><circle cy="-51" r="10" fill="#fff7bc" class="blink"/></g>`;
const wind = `<g transform="translate(8 -4)"><path d="M0 1v-30" stroke="#e8ffff" stroke-width="5"/><g transform="translate(0,-30)"><g class="spin"><path d="M0 0L0-23 4-5ZM0 0L20 12 2 6ZM0 0L-20 12 -6 0Z" fill="#fff" stroke="#8cafbd" stroke-width=".6"/><circle r="3" fill="#3671d3"/></g></g></g>`;
const palm = `<g transform="translate(17 -3)"><path d="M0 0Q-8 -15 0 -30" fill="none" stroke="#986032" stroke-width="4"/><path fill="#188752" d="M0 -28Q-14-39 -20-22Q-10-29 0-28Q-17-25 -9-13Q-6-23 0-28Q7-25 11-16Q17-31 0-28Q14-35 20-28Q13-43 0-28Q-5-47-14-41Z"/></g>`;
const crane = `<path d="M-18 0V-36H15M-18 -21L6 -36" stroke="#d27524" fill="none" stroke-width="5"/><path d="M13 -36v17" stroke="#354468"/><rect x="5" y="-20" width="16" height="11" fill="#fcac23"/>`;
function island(i: number) {
  const [x, y] = points[i];
  const shape = "M-49 -2L-35 -18 -10 -22 15 -19 39 -13 49 0 33 14 6 20 -26 15Z";
  const art = [
    tree(-24, -6) + house(3, 2, "#ee6340", 1.15) + tree(25, 6, 0.64),
    tree(20, -2, 0.8) + tower,
    tree(-16, -4, 1.1) +
      tree(6, -2, 1.48) +
      tree(23, 4, 0.83) +
      tree(-7, 9, 0.78),
    house(-12, -2, "#426be9") +
      house(14, 6, "#f27b36", 0.82) +
      tree(-28, 3, 0.62),
    house(-10, 4, "#ec7246", 0.86) + palm,
    tree(-15, 4, 0.87) + wind + tree(29, 1, 0.58),
    crane + house(11, 9, "#5276a8", 0.73),
    tree(-25, -1, 0.8) +
      house(-2, -2, "#e65c3c", 1.14) +
      house(19, 7, "#cc4533", 0.72),
    palm + tree(-19, 0, 0.68) + house(-2, 6, "#f3951c", 0.72),
  ][i];
  return `<g transform="translate(${x},${y})"><ellipse cy="7" rx="58" ry="26" fill="#79dacf" opacity=".55"/><ellipse cy="7" rx="62" ry="28" fill="none" stroke="#f2ffff" stroke-width="1.8" stroke-dasharray="37 13 21 8"/>
 <path d="${shape}" transform="translate(0,8)" fill="#b1824f"/><path d="${shape}" transform="translate(0,4)" fill="#edb769"/><path d="${shape}" fill="#ffe29e"/><path d="${shape}" transform="translate(0,-2) scale(.88 .83)" fill="#7dc95e"/><path d="M-36 -6L-13 -16 27 -11 8 3 -24 7Z" fill="#a2d762"/>
 <path d="M-33 5l-10 15 9 4 11-17Z" fill="#a36c3a" stroke="#784832"/><path d="M-34 9l9 3m-12 1 9 3m-12 1 9 3" stroke="#e7ba84" stroke-width="2"/>${art}</g>`;
}
export function ocean(
  m: Mission,
  plan: Plan | undefined,
  block: number,
  travel: boolean,
  lang: number,
) {
  const line = (a: number, b: number) =>
    "M" + points[a].join(" ") + " L" + points[b].join(" ");
  const voyage = plan
    ? "M" +
      [plan.path[0].from, ...plan.path.map((l) => l.to)]
        .map((i) => points[i].join(" "))
        .join(" L")
    : "";
  const first = m.stops[0],
    last = m.stops.at(-1)!;
  return `<svg viewBox="0 0 800 465" role="img" aria-label="${lang ? "Island routes" : "Ada rotaları"}" xmlns="http://www.w3.org/2000/svg">
 <defs><pattern id="sea" width="112" height="74" patternUnits="userSpaceOnUse"><path stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".63" d="M10 15q4 4 8 0t8 0M62 53h14M39 32h5M95 4h6" fill="none"/></pattern></defs>
 <rect width="800" height="465" fill="url(#sea)"/>
 <g transform="translate(75 378)" fill="#528ca0" opacity=".68"><circle r="31" stroke="#649dad" stroke-width="1" fill="none"/><path d="M0 -28L6-5 24 0 5 5 0 28 -5 5 -24 0 -5 -5Z"/><path fill="white" d="M0 -28L6-5 0 0 -5 5 0 28Z"/><text font-size="12" y="-36" text-anchor="middle">${lang ? "N" : "K"}</text></g>
 <path d="M305 52q6 -5 12 2q4-8 12-6M325 64q5-5 9 0q3-6 9-5M666 68q5-5 9 0q3-6 9-5M139 305q6 -5 12 2q4-8 12-6" fill="none" stroke="#447796" stroke-width="2" stroke-linecap="round"/>
 ${lanes.map(([a, b, d], i) => `<path d="${line(a, b)}" stroke="${block === i ? "#ef5e51" : "#568da8"}" stroke-opacity="${i === block ? 1 : 0.63}" stroke-width="${i === block ? 4 : 2}" stroke-dasharray="4 7" stroke-linecap="round"><title>${ports[a]} – ${ports[b]} · ${d} nm</title></path>`).join("")}
 ${plan ? `<path d="${voyage}" stroke="#fff" opacity=".92" stroke-width="9" fill="none"/><path class="course" d="${voyage}" stroke="#315ffd" stroke-width="5" fill="none"/>` : ""}
 ${points.map((_, i) => island(i)).join("")}
 ${points
   .map(([x, y], i) => {
     const active = m.stops.includes(i);
     const fill =
       first === i
         ? "#214feb"
         : last === i
           ? "#123047"
           : active
             ? "#643cc8"
             : "#fff";
     return `<g transform="translate(${x} ${y + 38})"><rect x="-41" y="-13" width="82" height="25" rx="8" fill="${fill}" stroke="#1c536a20"/><text text-anchor="middle" y="5" font-weight="700" font-size="14" fill="${active ? "white" : "#26465e"}">${ports[i]}</text></g>`;
   })
   .join("")}
 ${block >= 0 ? blocked(block) : ""}
 ${travel && plan ? `<g class="vessel"><ellipse rx="24" ry="9" fill="#fff" opacity=".8"/><path d="M-20 -6L22 -6 13 5 -12 5Z" fill="#1d3874"/><path d="M-12 -6v-12H4v12Z" fill="white" stroke="#28558c" stroke-width="2"/><path d="M-7 -11h7" stroke="#259cdf" stroke-width="4"/><path d="M-14 -18H6" stroke="#f2613c" stroke-width="4"/><animateMotion dur="6s" fill="freeze" path="${voyage}"/></g>` : ""}
 </svg>`;
}
function blocked(i: number) {
  const [a, b] = lanes[i],
    x = (points[a][0] + points[b][0]) / 2,
    y = (points[a][1] + points[b][1]) / 2;
  return `<g transform="translate(${x} ${y})"><circle r="12" fill="#ed4e43" stroke="white" stroke-width="2"/><path stroke="white" stroke-width="3" d="M-5-5L5 5M-5 5L5-5"/></g>`;
}

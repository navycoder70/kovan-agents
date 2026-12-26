# Kovan · Five-agent logistics lab

[Launch demo](https://navycoder70.github.io/kovan-agents/?id=1&lang=en) · [Türkçe](README.tr.md) · [Architecture](docs/architecture.md) · [Evaluation data](docs/benchmark.json)

A shipping team has 74 minutes and 205 credits to deliver 280 kg of festival lights. The auditor reports a closed lane. Can the team find a second route and stay within both limits?

Kovan simulates five communicating software agents on a fictional archipelago. Each decision follows a typed message. All calculations happen in the browser. No accounts, paid APIs or external language models.

![Five agents reroute the festival delivery](docs/desktop.png)

## Try the experiment

1. Open scenario 01. Keep the original conditions and inspect messages 4 and 5. The fastest offer is challenged when the Fener–Bulut lane closes.
2. Press Step to follow the revised quote. The second route takes 61 minutes instead of 58, costs 160 credits instead of 181, and raises modeled emissions from 83.7 to 86.8 kg.
3. Change the budget to 20. Review the held sailing and the closest offer. Replay with adjusted constraints.
4. Use Results to run all 100 manifests with three priorities. Export the data or copy the scenario URL to reproduce a single run.

## What's inside

- 100 named cargo manifests in ten categories, nine ports, 17 bidirectional lanes, five ships and five incident settings.
- Independent fleet, navigation, pricing, audit and dispatch decisions coordinated through an in-memory queue. Playback controls reveal the computed trace.
- Capacity, handling, time and cost constraints. The navigator enumerates simple paths per leg. The analyst ranks feasible quotes and the auditor can veto the first offer.
- Original animated SVG map, English and Turkish controls, per-agent histories, JSON exports and progress stored locally.
- TypeScript strict mode, Vite, Web Workers, Vitest, Playwright and GitHub Pages.

## Evaluation

The default manifests produced 98 approvals and two holds. The separate 300-run experiment compares matched cases approved under all three priorities. Means below use the same 98 scenarios. The incident type is fixed per scenario, but a closure or outage targets the chosen first proposal. These are synthetic observations, not estimates of real maritime performance.

| Priority | Minutes | Credits | kg CO₂ |
| --- | ---: | ---: | ---: |
| Fastest | 58.9 | 148.5 | 35.3 |
| Lowest cost | 77.8 | 101.1 | 22.8 |
| Lowest emissions | 72.5 | 113.3 | 18.3 |

[Comparison screenshot](docs/benchmark.png) · [Mobile screenshot](docs/mobile.png)

## Run locally

Use Node 22 and npm with Chrome installed.

```sh
npm ci
npm run dev
npm test
npm run build
npm run browser
npm run evaluate
```

The dev server uses /kovan-agents/. The browser suite serves the production build automatically. Set BROWSER=msedge to select Edge. Set SHOTS=1 for screenshot captures. The GitHub Actions workflow builds, tests and publishes dist on main. Configure Pages to use Actions for a fork and change the base URL in the Vite and Playwright configs.

## Limits

The agents are deterministic policies. Text is rendered from structured decisions. There is no model inference. The educational scheduling model handles one shipment at a time, at most one disruption and one retry. Wave, price and emissions factors are fictional. No live weather, navigation advice or real dispatch. Do not use for actual operations.

[MIT license](LICENSE)

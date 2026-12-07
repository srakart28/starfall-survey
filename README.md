# Starfall Survey

![make.fun bounty](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)
![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/srakart28/starfall-survey/rank.svg)
![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/srakart28/starfall-survey/reward.svg)

A space exploration game built for make.fun's [Make the best space exploration game](https://make.fun/bounty/best-space-exploration-game-20261204-1200) bounty.

## The game

You fly the survey ship **Kestrel** across a star chart of six uncharted worlds. Every leg of the journey costs fuel, so every route is a decision: push on to the next world or swing back to Meridian Station to refuel and sell ore.

- **Survey 6 worlds** — fly close to a planet and press **E**: Embera's magma vents, Glaciem's frozen ocean, Verdantia's jungle, Ferrum's iron ranges, Aurelia's singing dunes, Umbra's twilight ruins. Each survey writes a finding into the discovery log.
- **Mine the asteroid belt** — press **E** near a rock to take its ore, then dock at Meridian Station to sell it for credits.
- **Decode anomalies** — fire a scan pulse (**SPACE**) near a strange signal to turn it into data.
- **Mind your fuel** — thrust burns it, scans cost it, and running dry between the stars strands you.

Survey all six worlds to complete the expedition. Your score is data, ore, credits and the time you took.

## Controls

- **WASD / arrow keys** — thrust (with real drift)
- **SPACE** — scan pulse
- **E** — survey / mine / dock
- **Click a planet** — plot a course line to it
- **ENTER** — launch, **R** — fly again

## Play it

Static files only — no build step, no network. Serve `game/` with any static server (`node serve.ts` → http://localhost:8080) and open `game/index.html` in desktop Chrome.

## Layout

- `game/src/config.js` — tuning, palette, the six worlds
- `game/src/random.js` — seeded random source
- `game/src/world.js` — starfield, planets, belt, anomalies, station
- `game/src/input.js` — keyboard and mouse
- `game/src/ship.js` — thrust, drift, fuel, scan pulse
- `game/src/survey.js` — survey / mine / scan / dock rules and the discovery log
- `game/src/render.js` — canvas drawing, HUD, star chart, screens
- `game/src/shots.js` — screenshot scenes (real play, autopilot)
- `game/src/main.js` — game loop and screens
- `main.ts` — hands the game in to make.fun

MIT licensed.

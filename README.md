# WaterMaze

A browser maze where the tide continuously rises and falls — revealing and hiding paths so the solution changes as the water moves.

![Desktop screenshot](docs/screenshots/desktop.png)

![Mobile screenshot](docs/screenshots/mobile.png)

## Why WaterMaze

| Alternative | Limitation | WaterMaze |
| --- | --- | --- |
| Generic static mazes | The path is fixed; once solved, the puzzle is done | The waterline moves, so the walkable path changes continuously |
| Maze games with water as decoration | Water is visual flavor, not a mechanic | Water is the core mechanic: cells flood and uncover based on tide level |
| Pure puzzle solvers | No timing or risk | Flood-time pressure forces you to move and adapt |

## Features

- Seeded maze generation with deterministic replay
- Continuous tide level that floods and uncovers cells
- Hidden paths revealed only below the current waterline
- Player movement with collision and flood-time pressure
- Multiple levels with increasing tide speed and amplitude
- Score, best-time tracking, and local persistence
- Keyboard, touch, and reduced-motion support
- Pure core logic separated from rendering for plugin reuse

## Install and run

```sh
npm install
npm run build
npx serve .        # or: python3 -m http.server 8080
```

Then open http://localhost:8080 (or the port printed by your static server).

The app is a static site: `index.html` loads `dist/bundle.js` and `src/ui/style.css`.

## Tests

```sh
npm test           # node --test (unit tests for core)
npm run typecheck  # tsc --noEmit
npm run check      # typecheck + build + tests
```

CLI demo (prints a maze and current tide state):

```sh
npm run demo -- [seed] [cols] [rows] [seconds]
```

## Controls

- Arrow keys / WASD: move
- R: restart level
- N: next level (after winning)
- Touch buttons or swipe on canvas
- Reduced motion: half-rate tide tick (respects `prefers-reduced-motion`)

## Plugin

`src/core` is pure and dependency-free (no DOM, no Node APIs). It exports:

- `createRng`, `hashSeed` — deterministic seeded RNG
- `generateMaze`, `neighbors` — seeded maze generation
- `tideAt`, `isRevealed`, `isFlooded`, `cellElevation`, `elevationGrid`, `revealedCount` — tide model
- `createGame`, `tick`, `move`, `canMove`, `isWalkable`, `isPlayerFlooded`, `walkableNeighbors`, `tideAtState`, `playerElevation` — game state machine
- `levelConfig`, `scoreFor`, `isBetterTime` — level progression and scoring

To wrap it as a Node plugin:

```ts
import { createGame, tick, move, levelConfig } from './src/core/index.ts';
// or after compiling: import { createGame } from 'watermaze-core';
```

To wrap it as a browser plugin, bundle `src/core/index.ts` with esbuild/rollup and expose the exports on `window` or as an ES module. The UI in `src/ui/main.ts` is a reference consumer.

## Project layout

- `src/core/` — pure logic (maze, tide, game, levels, rng)
- `src/ui/` — canvas renderer and input (imports core)
- `test/` — node --test unit tests
- `scripts/demo.ts` — CLI demo
- `index.html`, `dist/` — static entry and built bundle

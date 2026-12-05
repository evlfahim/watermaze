# WaterMaze

A browser maze where the tide continuously rises and falls, revealing and hiding paths so the solution changes as the water moves.

## How to run locally

```sh
npm install
npm run build
npx serve .        # or: python3 -m http.server 8080
```

Then open http://localhost:8080 (or the port printed by your static server).

The app is a static site: `index.html` loads `dist/bundle.js` and `src/ui/style.css`.

## How to test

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

## How to wrap src/core as a plugin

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

# WaterMaze

> A browser maze where the tide continuously rises and falls, revealing and hiding paths so the solution changes as the water moves.

Task: WaterMaze: browser maze where tide levels reveal hidden paths; better than generic mazes by making water the mechanic #game #web _(idea from Jarvis)_

## Why it is better than what exists
- Generic static mazes where the path is fixed
- Maze games with water as decoration instead of the core mechanic
- Pure puzzle solvers that do not teach timing and risk

## Features
- Seeded maze generation with deterministic replay
- Continuous tide level that floods and uncovers cells
- Hidden paths revealed only below the current waterline
- Player movement with collision and flood-time pressure
- Multiple levels with increasing tide speed and amplitude
- Score, best-time tracking, and local persistence
- Keyboard, touch, and reduced-motion support
- Pure core logic separated from rendering for plugin reuse

## Stack
Plain web frontend plus TypeScript core, Node built-in test runner, no paid services

## Becoming a plugin
Keep src/core pure and dependency-free (generateMaze, tideAt, step, isWalkable); UI imports it, and the same core can be wrapped as a Node/browser plugin or Sentry-workshop extension.

## Steps
- [ ] 1. Run npm init -y, create src/core, src/ui, test, and add a test script using node --test
- [ ] 2. Implement seeded RNG and maze generation in src/core/maze.ts
- [ ] 3. Implement tide model and cell reveal rules in src/core/tide.ts
- [ ] 4. Implement player movement, collision, flood check, and win detection in src/core/game.ts
- [ ] 5. Add unit tests for generation, tide reveal, movement, and win/loss using node --test
- [ ] 6. Add a small CLI demo that prints a maze and current tide state
- [ ] 7. Create index.html and a minimal canvas/DOM UI in src/ui
- [ ] 8. Wire UI controls to core state with requestAnimationFrame and keyboard/touch input
- [ ] 9. Add level progression, score, best-time persistence, and reduced-motion handling
- [ ] 10. Run npm test and a local browser smoke check with a static server
- [ ] 11. Write README with how to run locally, how to test, and how to wrap src/core as a plugin

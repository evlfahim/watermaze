// CLI demo: prints a maze and current tide state.
// Usage: node scripts/demo.ts [seed] [cols] [rows] [seconds]
import { createGame, tick, tideAtState, isWalkable, isPlayerFlooded, type GameState } from '../src/core/game.ts';
import { revealedCount } from '../src/core/tide.ts';

const seed = process.argv[2] ?? 'watermaze';
const cols = Number(process.argv[3] ?? 12);
const rows = Number(process.argv[4] ?? 8);
const seconds = Number(process.argv[5] ?? 0);

const tide = { base: 0.5, amplitude: 0.45, speed: 0.6 };
let state: GameState = createGame({ cols, rows, seed, tide });
// Advance time in small steps so flood/win logic runs.
const steps = Math.ceil(seconds / 0.1);
for (let i = 0; i < steps; i++) state = tick(state, 0.1);

const tideNow = tideAtState(state);
const total = cols * rows;
const revealed = revealedCount(state.elevations, tideNow);

console.log(`WaterMaze demo — seed "${seed}" — ${cols}x${rows}`);
console.log(`time=${state.time.toFixed(2)}s  tide=${tideNow.toFixed(3)}  revealed=${revealed}/${total}  status=${state.status}`);
console.log(`player=(${state.player.x},${state.player.y})  flooded=${isPlayerFlooded(state)}  moves=${state.moves}`);
console.log('');

// Render: '@' player, 'E' end, '.' dry, '~' flooded; walls as '#'.
const top = '+' + '--'.repeat(cols) + '+';
console.log(top);
for (let y = 0; y < rows; y++) {
  let line = '|';
  for (let x = 0; x < cols; x++) {
    const w = state.maze.walls[y][x];
    const isPlayer = state.player.x === x && state.player.y === y;
    const isEnd = state.maze.end.x === x && state.maze.end.y === y;
    const dry = isWalkable(state, x, y);
    let cell: string;
    if (isPlayer) cell = '@';
    else if (isEnd) cell = 'E';
    else cell = dry ? '.' : '~';
    line += (w.w ? '#' : ' ') + cell + (w.e ? '#' : ' ');
  }
  console.log(line);
  let border = '+';
  for (let x = 0; x < cols; x++) {
    border += state.maze.walls[y][x].s ? '--' : '  ';
  }
  console.log(border + '+');
}

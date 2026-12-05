// Player movement, collision, flood check, and win detection.
// Pure and dependency-free; UI imports this.

import { generateMaze, neighbors, type Maze } from './maze.ts';
import { assertPositiveInt, assertFiniteNumber } from './validate.ts';
import { tideAt, isRevealed, elevationGrid, type TideConfig } from './tide.ts';

export type Direction = 'n' | 'e' | 's' | 'w';

export interface GameConfig {
  cols: number;
  rows: number;
  seed: number | string;
  tide: TideConfig;
}

export interface GameState {
  maze: Maze;
  seed: number;
  cols: number;
  rows: number;
  tideCfg: TideConfig;
  elevations: number[][];
  player: { x: number; y: number };
  time: number;          // seconds elapsed
  status: 'playing' | 'won' | 'lost';
  moves: number;
  startedAt: number;     // time when game started (0 for fresh)
  wonAt?: number;
}

export function createGame(cfg: GameConfig): GameState {
  assertPositiveInt(cfg.cols, 'cols');
  assertPositiveInt(cfg.rows, 'rows');
  if (cfg.tide == null || typeof cfg.tide !== 'object') {
    throw new TypeError('tide config is required');
  }
  assertFiniteNumber(cfg.tide.base, 'tide.base');
  assertFiniteNumber(cfg.tide.amplitude, 'tide.amplitude');
  assertFiniteNumber(cfg.tide.speed, 'tide.speed');
  if (cfg.tide.phase !== undefined) assertFiniteNumber(cfg.tide.phase, 'tide.phase');
  const maze = generateMaze(cfg.cols, cfg.rows, cfg.seed);
  return {
    maze,
    seed: maze.seed,
    cols: cfg.cols,
    rows: cfg.rows,
    tideCfg: cfg.tide,
    elevations: elevationGrid(maze.seed, cfg.cols, cfg.rows),
    player: { ...maze.start },
    time: 0,
    status: 'playing',
    moves: 0,
    startedAt: 0,
  };
}

export function tideAtState(state: GameState): number {
  return tideAt(state.time, state.tideCfg);
}

export function playerElevation(state: GameState): number {
  return state.elevations[state.player.y][state.player.x];
}

// A cell is walkable when it is inside the maze, dry (revealed), and not flooded.
export function isWalkable(state: GameState, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= state.cols || y >= state.rows) return false;
  const tide = tideAtState(state);
  return isRevealed(state.elevations[y][x], tide);
}

// Can the player move in dir? Requires open wall and dry destination.
export function canMove(state: GameState, dir: Direction): boolean {
  if (state.status !== 'playing') return false;
  const { x, y } = state.player;
  const w = state.maze.walls[y][x];
  let nx = x, ny = y;
  if (dir === 'n') { if (w.n) return false; ny = y - 1; }
  else if (dir === 'e') { if (w.e) return false; nx = x + 1; }
  else if (dir === 's') { if (w.s) return false; ny = y + 1; }
  else { if (w.w) return false; nx = x - 1; }
  if (nx < 0 || ny < 0 || nx >= state.cols || ny >= state.rows) return false;
  return isWalkable(state, nx, ny);
}

// Advance time and check flood/win. Returns a new state (immutable-ish).
export function tick(state: GameState, dt: number): GameState {
  if (state.status !== 'playing') return state;
  const next = { ...state, time: state.time + dt };
  const tide = tideAtState(next);
  const elev = next.elevations[next.player.y][next.player.x];
  if (tide >= elev) {
    next.status = 'lost';
    return next;
  }
  if (next.player.x === next.maze.end.x && next.player.y === next.maze.end.y) {
    next.status = 'won';
    next.wonAt = next.time;
  }
  return next;
}

// Attempt a move; returns new state (unchanged if blocked).
export function move(state: GameState, dir: Direction): GameState {
  if (state.status !== 'playing') return state;
  if (!canMove(state, dir)) return state;
  const { x, y } = state.player;
  let nx = x, ny = y;
  if (dir === 'n') ny = y - 1;
  else if (dir === 'e') nx = x + 1;
  else if (dir === 's') ny = y + 1;
  else nx = x - 1;
  const next: GameState = {
    ...state,
    player: { x: nx, y: ny },
    moves: state.moves + 1,
  };
  // Win check immediately on arrival.
  if (nx === next.maze.end.x && ny === next.maze.end.y) {
    next.status = 'won';
    next.wonAt = next.time;
  }
  return next;
}

// Flood check: is the player currently standing in water?
export function isPlayerFlooded(state: GameState): boolean {
  return tideAtState(state) >= playerElevation(state);
}

// Neighbors of the player that are walkable (for UI hints).
export function walkableNeighbors(state: GameState): { x: number; y: number }[] {
  return neighbors(state.maze, state.player.x, state.player.y).filter(
    (n) => isWalkable(state, n.x, n.y)
  );
}

import { createRng, hashSeed, type Rng } from './rng.ts';

export interface Maze {
  cols: number;
  rows: number;
  // walls[y][x] = { n, e, s, w } booleans; true = wall present
  walls: { n: boolean; e: boolean; s: boolean; w: boolean }[][];
  start: { x: number; y: number };
  end: { x: number; y: number };
  seed: number;
}

export function generateMaze(cols: number, rows: number, seed: number | string): Maze {
  const s = typeof seed === 'string' ? hashSeed(seed) : seed >>> 0;
  const rng: Rng = createRng(s);
  const walls = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ n: true, e: true, s: true, w: true }))
  );
  const visited = Array.from({ length: rows }, () => new Array(cols).fill(false));
  const stack: { x: number; y: number }[] = [{ x: 0, y: 0 }];
  visited[0][0] = true;
  while (stack.length > 0) {
    const cur = stack[stack.length - 1];
    const options: { x: number; y: number; dir: 'n' | 'e' | 's' | 'w' }[] = [];
    if (cur.y > 0 && !visited[cur.y - 1][cur.x]) options.push({ x: cur.x, y: cur.y - 1, dir: 'n' });
    if (cur.x < cols - 1 && !visited[cur.y][cur.x + 1]) options.push({ x: cur.x + 1, y: cur.y, dir: 'e' });
    if (cur.y < rows - 1 && !visited[cur.y + 1][cur.x]) options.push({ x: cur.x, y: cur.y + 1, dir: 's' });
    if (cur.x > 0 && !visited[cur.y][cur.x - 1]) options.push({ x: cur.x - 1, y: cur.y, dir: 'w' });
    if (options.length === 0) { stack.pop(); continue; }
    const pick = options[Math.floor(rng() * options.length)];
    const cw = walls[cur.y][cur.x];
    const nw = walls[pick.y][pick.x];
    if (pick.dir === 'n') { cw.n = false; nw.s = false; }
    if (pick.dir === 'e') { cw.e = false; nw.w = false; }
    if (pick.dir === 's') { cw.s = false; nw.n = false; }
    if (pick.dir === 'w') { cw.w = false; nw.e = false; }
    visited[pick.y][pick.x] = true;
    stack.push(pick);
  }
  // Remove a few extra walls for loops (more interesting tide paths)
  const extra = Math.floor(cols * rows * 0.08);
  for (let i = 0; i < extra; i++) {
    const x = Math.floor(rng() * cols);
    const y = Math.floor(rng() * rows);
    const dir = Math.floor(rng() * 4);
    if (dir === 0 && y > 0) { walls[y][x].n = false; walls[y - 1][x].s = false; }
    else if (dir === 1 && x < cols - 1) { walls[y][x].e = false; walls[y][x + 1].w = false; }
    else if (dir === 2 && y < rows - 1) { walls[y][x].s = false; walls[y + 1][x].n = false; }
    else if (x > 0) { walls[y][x].w = false; walls[y][x - 1].e = false; }
  }
  return { cols, rows, walls, start: { x: 0, y: 0 }, end: { x: cols - 1, y: rows - 1 }, seed: s };
}

export function neighbors(maze: Maze, x: number, y: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  const w = maze.walls[y][x];
  if (!w.n && y > 0) out.push({ x, y: y - 1 });
  if (!w.e && x < maze.cols - 1) out.push({ x: x + 1, y });
  if (!w.s && y < maze.rows - 1) out.push({ x, y: y + 1 });
  if (!w.w && x > 0) out.push({ x: x - 1, y });
  return out;
}

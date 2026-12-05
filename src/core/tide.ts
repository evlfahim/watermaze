// Tide model: continuous water level that floods and uncovers cells.
// Pure and dependency-free; UI imports this.

export interface TideConfig {
  base: number;      // mean water level, 0..1
  amplitude: number; // swing above/below base, 0..1
  speed: number;     // radians per second
  phase?: number;    // initial phase offset (radians)
}

export interface CellElevation {
  x: number;
  y: number;
  elevation: number; // 0..1; cell is dry when tide < elevation
}

// Deterministic per-cell elevation in [0,1] derived from the maze seed.
// Uses a hash so it is stable across runs and independent of generation order.
export function cellElevation(seed: number, x: number, y: number): number {
  let h = (seed >>> 0) ^ Math.imul(x + 1, 0x9e3779b1) ^ Math.imul(y + 1, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 16), 0x21f0aaad);
  h = Math.imul(h ^ (h >>> 15), 0x735a2d97);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

// Continuous tide level at time t (seconds). Clamped to [0,1].
export function tideAt(t: number, cfg: TideConfig): number {
  const phase = cfg.phase ?? 0;
  const v = cfg.base + cfg.amplitude * Math.sin(t * cfg.speed + phase);
  return Math.max(0, Math.min(1, v));
}

// A cell is revealed (dry, visible, walkable) when the tide is below its elevation.
export function isRevealed(elevation: number, tide: number): boolean {
  return tide < elevation;
}

export function isFlooded(elevation: number, tide: number): boolean {
  return tide >= elevation;
}

// Elevation grid for a maze (rows x cols).
export function elevationGrid(seed: number, cols: number, rows: number): number[][] {
  const grid: number[][] = [];
  for (let y = 0; y < rows; y++) {
    const row: number[] = [];
    for (let x = 0; x < cols; x++) row.push(cellElevation(seed, x, y));
    grid.push(row);
  }
  return grid;
}

// Count of revealed cells at a tide level.
export function revealedCount(grid: number[][], tide: number): number {
  let n = 0;
  for (const row of grid) for (const e of row) if (isRevealed(e, tide)) n++;
  return n;
}

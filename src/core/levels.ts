// Level progression, scoring, and best-time helpers. Pure and dependency-free.

import type { TideConfig } from './tide.ts';

export interface LevelConfig {
  level: number;
  cols: number;
  rows: number;
  seed: string;
  tide: TideConfig;
}

// Deterministic per-level config: tide speeds up and swings wider with level.
export function levelConfig(level: number): LevelConfig {
  const lvl = Math.max(1, Math.floor(level));
  const cols = 14 + Math.min(6, Math.floor((lvl - 1) / 2));
  const rows = 10 + Math.min(4, Math.floor((lvl - 1) / 2));
  return {
    level: lvl,
    cols,
    rows,
    seed: `watermaze-l${lvl}`,
    tide: {
      base: 0.5,
      amplitude: Math.min(0.6, 0.4 + lvl * 0.03),
      speed: Math.min(1.6, 0.45 + lvl * 0.12),
      phase: (lvl * 1.7) % (Math.PI * 2),
    },
  };
}

// Score for a win: base points minus time/move penalty, scaled by level.
export function scoreFor(level: number, time: number, moves: number): number {
  const base = 100 * level;
  const timePenalty = Math.floor(time * 2);
  const movePenalty = Math.floor(moves * 0.5);
  return Math.max(10, base - timePenalty - movePenalty);
}

// Best-time record stored per level.
export interface BestTime {
  level: number;
  bestTime: number; // seconds
  bestScore: number;
}

export function isBetterTime(current: number | undefined, candidate: number): boolean {
  return current === undefined || candidate < current;
}

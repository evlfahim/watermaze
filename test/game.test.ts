import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, tick, move, canMove, isWalkable, isPlayerFlooded, walkableNeighbors } from '../src/core/game.ts';

const cfg = { cols: 8, rows: 8, seed: 'test-seed', tide: { base: 0.1, amplitude: 0.05, speed: 0.5 } };

test('createGame initializes state', () => {
  const g = createGame(cfg);
  assert.equal(g.status, 'playing');
  assert.deepEqual(g.player, { x: 0, y: 0 });
  assert.equal(g.time, 0);
  assert.equal(g.moves, 0);
});

test('move blocked by wall returns unchanged state', () => {
  const g = createGame(cfg);
  // find a direction that is blocked
  const dirs = ['n','e','s','w'] as const;
  const blocked = dirs.find(d => !canMove(g, d));
  assert.ok(blocked);
  const g2 = move(g, blocked);
  assert.equal(g2.moves, 0);
  assert.deepEqual(g2.player, g.player);
});

test('move into open dry cell increments moves', () => {
  const g = createGame(cfg);
  const dirs = ['n','e','s','w'] as const;
  const open = dirs.find(d => canMove(g, d));
  assert.ok(open);
  const g2 = move(g, open);
  assert.equal(g2.moves, 1);
});

test('tick advances time and can lose by flood', () => {
  const g = createGame({ cols: 5, rows: 5, seed: 'flood', tide: { base: 0.9, amplitude: 0.2, speed: 1 } });
  // tide at t=0 is 0.9; player elevation may be lower -> likely lost quickly
  let cur = g;
  for (let i = 0; i < 100 && cur.status === 'playing'; i++) cur = tick(cur, 0.1);
  assert.equal(cur.status, 'lost');
});

test('win detection on reaching end cell', () => {
  // 1x1 maze: start == end
  const g = createGame({ cols: 1, rows: 1, seed: 'x', tide: { base: 0.01, amplitude: 0.01, speed: 1 } });
  const g2 = tick(g, 0.01);
  assert.equal(g2.status, 'won');
});

test('isPlayerFlooded consistent with tide and elevation', () => {
  const g = createGame(cfg);
  const tide = 0.1 + 0.05 * Math.sin(0); // tide at t=0
  const elev = g.elevations[g.player.y][g.player.x];
  assert.equal(isPlayerFlooded(g), tide >= elev);
});

test('walkableNeighbors returns only walkable open neighbors', () => {
  const g = createGame(cfg);
  const ns = walkableNeighbors(g);
  for (const n of ns) assert.ok(isWalkable(g, n.x, n.y));
});

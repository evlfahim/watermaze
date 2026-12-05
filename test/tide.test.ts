import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tideAt, isRevealed, isFlooded, cellElevation, elevationGrid, revealedCount } from '../src/core/tide.ts';

test('tideAt is clamped to [0,1]', () => {
  const cfg = { base: 0.5, amplitude: 0.9, speed: 1 };
  for (let t = 0; t < 20; t += 0.1) {
    const v = tideAt(t, cfg);
    assert.ok(v >= 0 && v <= 1);
  }
});

test('tideAt is deterministic', () => {
  const cfg = { base: 0.4, amplitude: 0.3, speed: 0.7, phase: 1 };
  assert.equal(tideAt(3.3, cfg), tideAt(3.3, cfg));
});

test('cellElevation is deterministic and in [0,1)', () => {
  assert.equal(cellElevation(5, 2, 3), cellElevation(5, 2, 3));
  for (let x = 0; x < 20; x++) for (let y = 0; y < 20; y++) {
    const e = cellElevation(9, x, y);
    assert.ok(e >= 0 && e < 1);
  }
});

test('isRevealed/isFlooded are complementary', () => {
  assert.equal(isRevealed(0.5, 0.4), true);
  assert.equal(isFlooded(0.5, 0.4), false);
  assert.equal(isRevealed(0.5, 0.5), false);
  assert.equal(isFlooded(0.5, 0.5), true);
});

test('elevationGrid shape and revealedCount', () => {
  const g = elevationGrid(11, 4, 3);
  assert.equal(g.length, 3);
  assert.equal(g[0].length, 4);
  const n = revealedCount(g, 0);
  assert.equal(n, 12); // tide 0 reveals everything
  const m = revealedCount(g, 1);
  assert.equal(m, 0);  // tide 1 reveals nothing
});

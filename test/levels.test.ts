import { test } from 'node:test';
import assert from 'node:assert/strict';
import { levelConfig, scoreFor, isBetterTime } from '../src/core/levels.ts';

test('levelConfig increases tide speed and amplitude with level', () => {
  const l1 = levelConfig(1), l5 = levelConfig(5);
  assert.ok(l5.tide.speed > l1.tide.speed);
  assert.ok(l5.tide.amplitude > l1.tide.amplitude);
  assert.equal(l1.level, 1);
});

test('levelConfig is deterministic and clamps level >= 1', () => {
  assert.deepEqual(levelConfig(3), levelConfig(3));
  assert.equal(levelConfig(0).level, 1);
});

test('scoreFor decreases with time and moves, scaled by level', () => {
  const s1 = scoreFor(1, 10, 20);
  const s2 = scoreFor(1, 30, 40);
  assert.ok(s1 > s2);
  assert.ok(scoreFor(3, 10, 20) > scoreFor(1, 10, 20));
  assert.ok(scoreFor(1, 1000, 1000) >= 10);
});

test('isBetterTime handles undefined and comparisons', () => {
  assert.equal(isBetterTime(undefined, 5), true);
  assert.equal(isBetterTime(5, 4), true);
  assert.equal(isBetterTime(5, 6), false);
});

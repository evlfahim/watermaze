import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/core/game.ts';

const tide = { base: 0.5, amplitude: 0.4, speed: 0.6 };

test('createGame rejects non-positive cols', () => {
  assert.throws(() => createGame({ cols: 0, rows: 4, seed: 's', tide }), RangeError);
  assert.throws(() => createGame({ cols: -2, rows: 4, seed: 's', tide }), RangeError);
  assert.throws(() => createGame({ cols: 2.5, rows: 4, seed: 's', tide }), RangeError);
  assert.throws(() => createGame({ cols: NaN, rows: 4, seed: 's', tide }), RangeError);
});

test('createGame rejects non-positive rows', () => {
  assert.throws(() => createGame({ cols: 4, rows: 0, seed: 's', tide }), RangeError);
});

test('createGame rejects non-finite tide values', () => {
  assert.throws(() => createGame({ cols: 4, rows: 4, seed: 's', tide: { ...tide, base: NaN } }), RangeError);
  assert.throws(() => createGame({ cols: 4, rows: 4, seed: 's', tide: { ...tide, speed: Infinity } }), RangeError);
});

test('createGame rejects missing tide', () => {
  assert.throws(() => createGame({ cols: 4, rows: 4, seed: 's', tide: undefined as any }), TypeError);
});

test('createGame accepts valid config', () => {
  const g = createGame({ cols: 4, rows: 4, seed: 's', tide });
  assert.equal(g.cols, 4);
});

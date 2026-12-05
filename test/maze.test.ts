import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateMaze, neighbors } from '../src/core/maze.ts';
import { createRng, hashSeed } from '../src/core/rng.ts';

test('generateMaze is deterministic for same seed', () => {
  const a = generateMaze(10, 10, 'abc');
  const b = generateMaze(10, 10, 'abc');
  assert.deepEqual(a, b);
});

test('different seeds produce different mazes', () => {
  const a = generateMaze(10, 10, 'a');
  const b = generateMaze(10, 10, 'b');
  assert.notDeepEqual(a.walls, b.walls);
});

test('maze is fully connected (BFS reaches all cells)', () => {
  const m = generateMaze(12, 12, 42);
  const seen = new Set(['0,0']);
  const stack = [{ x: 0, y: 0 }];
  while (stack.length) {
    const c = stack.pop()!;
    for (const n of neighbors(m, c.x, c.y)) {
      const k = n.x + ',' + n.y;
      if (!seen.has(k)) { seen.add(k); stack.push(n); }
    }
  }
  assert.equal(seen.size, 12 * 12);
});

test('start is (0,0) and end is (cols-1, rows-1)', () => {
  const m = generateMaze(8, 6, 7);
  assert.deepEqual(m.start, { x: 0, y: 0 });
  assert.deepEqual(m.end, { x: 7, y: 5 });
});

test('hashSeed is stable and numeric', () => {
  assert.equal(hashSeed('water'), hashSeed('water'));
  assert.notEqual(hashSeed('a'), hashSeed('b'));
  assert.equal(typeof hashSeed('x'), 'number');
});

test('createRng is deterministic and in [0,1)', () => {
  const r1 = createRng(123), r2 = createRng(123);
  for (let i = 0; i < 100; i++) {
    const v = r1();
    assert.equal(v, r2());
    assert.ok(v >= 0 && v < 1);
  }
});

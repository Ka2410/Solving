import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"rows": "A | P1 | \nB | P1 | 25\nC | P2 | 10", "preset": "P1"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["A", "يرث الإعداد المشترك"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.throws(() => solve({...sample, ...{"preset": ""}})); });

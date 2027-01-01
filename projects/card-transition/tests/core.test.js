import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"rows": "ملاحظة 1 | A,B\nملاحظة 2 | A", "remove": "A", "add": ""};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["ملاحظة 1", "B"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.throws(() => solve({...sample, ...{"remove": ""}})); });

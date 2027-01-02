import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"old": "4", "next": "6", "rows": "دقيق | 200 | g | 2 | كوب"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["دقيق", "300 g · 3 كوب"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.throws(() => solve({...sample, ...{"old": "0"}})); });

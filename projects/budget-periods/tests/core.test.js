import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"date": "2027-01-05", "start": "25"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["بداية الدورة", "2026-12-25"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.throws(() => solve({...sample, ...{"start": "31"}})); });

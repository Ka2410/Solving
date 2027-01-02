import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"rows": "تصميم | 2027-01-01 | 2027-01-05\nمراجعة | 2027-01-06 | 2027-01-08"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["تصميم", "2027-01-01 → 2027-01-05 · 5 يوم"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.throws(() => solve({...sample, ...{"rows": "عمل | 2027-01-05 | 2027-01-01"}})); });

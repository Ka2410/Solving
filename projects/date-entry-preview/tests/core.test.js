import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"raw": "12/05/2026", "order": "mdy"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["التاريخ الموحد", "2026-12-05"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.throws(() => solve({...sample, ...{"raw": "99/31/2026"}})); });

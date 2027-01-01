import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"rows": "A | 2026-12-20\nB | 2026-12-28", "today": "2027-01-01"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["A", "12 يومًا منذ الشحن"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.throws(() => solve({...sample, ...{"today": "2026-01-01"}})); });

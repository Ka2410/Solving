import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"rows": "فيديو A | 2026-12-01\nفيديو B | 2026-12-31", "today": "2027-01-01", "limit": "7"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["فيديو A", "31 يوم · قديم"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.throws(() => solve({...sample, ...{"limit": "-1"}})); });

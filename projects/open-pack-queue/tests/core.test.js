import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"rows": "حليب A | 2026-12-30\nحليب B | مغلقة"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["1 · حليب A", "2026-12-30"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.throws(() => solve({...sample, ...{"rows": "عبوة | 2026-02-30"}})); });

import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"rows": "أرز | 5 | 4\nسكر | 2 | 2"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["أرز", "متبقٍ 1 · فائض 0"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.throws(() => solve({...sample, ...{"rows": "أرز | 1 | -1"}})); });

test('preserves small quantities and rejects unsupported precision', () => {
  assert.deepEqual(solve({ rows: 'أرز | ١٫٠٠٠٠٠١ | ١' })[0], ['أرز', 'متبقٍ 0.000001 · فائض 0']);
  assert.throws(() => solve({ rows: 'أرز | 1.0000001 | 1' }), /ست خانات/);
});

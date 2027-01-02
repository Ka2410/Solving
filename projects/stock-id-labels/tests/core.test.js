import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"rows": "B-12 | ورق | 4\nB-12 | حبر | 2\nB-13 | قلم | 5"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["B-12 · ورق", "4 وحدة · معرّف مكرر"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.throws(() => solve({...sample, ...{"rows": "A | قلم | -1"}})); });

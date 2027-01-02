import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"text": "وصفة (https://example.org/recipe)"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["رابط 1", "https://example.org/recipe"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.deepEqual(solve({...sample, ...{"text": "نص بلا روابط"}}), []); });

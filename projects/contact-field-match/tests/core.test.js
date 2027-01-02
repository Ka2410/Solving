import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"rows": "ليلى | leila@example.org | مكتب | ظاهر\nعمر | omar@example.org | حساب قديم | مخفي", "query": "قديم"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["عمر", "الملاحظة · مخفي"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.throws(() => solve({...sample, ...{"query": ""}})); });

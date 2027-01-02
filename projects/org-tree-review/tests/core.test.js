import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"rows": "A | \nB | A\nC | B"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["A", "سليم"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.deepEqual(solve({...sample, ...{"rows": "A | B\nB | A"}})[0], ["A", "دورة في التسلسل"]); });

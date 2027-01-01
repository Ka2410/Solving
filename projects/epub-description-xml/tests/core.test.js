import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"text": "فقرة أولى\nفقرة ثانية"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["عنصر الوصف", "<dc:description>فقرة أولى&#10;فقرة ثانية</dc:description>"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.deepEqual(solve({...sample, ...{"text": "<&"}})[0], ["عنصر الوصف", "<dc:description>&lt;&amp;</dc:description>"]); });

import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"before": "audio.mp3 | 1200 | abc\ncover.jpg | 400 | def", "after": "audio.mp3 | 1300 | xyz"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["audio.mp3", "تعارض محتمل"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.throws(() => solve({...sample, ...{"before": "A | 1 | x\nA | 2 | y"}})); });

test("compares Arabic byte counts and reports entries absent from the incoming list", () => {
  assert.deepEqual(solve({ before: "A | ١٠ | abc\nB | 20 | def", after: "A | 10 | abc" }), [
    ["A", "بصمتان متطابقتان"], ["B", "غير موجود في القائمة الواردة"]
  ]);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"playlist": "#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=640x360\nlow.m3u8"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["low.m3u8", "800000 bit/s"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.throws(() => solve({...sample, ...{"playlist": "bad"}})); });

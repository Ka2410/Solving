import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"src": "https://example.org/a.jpg 1x, https://example.org/b.jpg 1.5x"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["1x", "https://example.org/a.jpg"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.throws(() => solve({...sample, ...{"src": "https://example.org/a.jpg nonsense"}})); });

test("rejects non-finite densities and unsafe integer widths", () => {
  for (const descriptor of ["9".repeat(400) + "x", "9007199254740992w"]) {
    assert.throws(() => solve({ src: "https://example.org/a.jpg " + descriptor }));
  }
});

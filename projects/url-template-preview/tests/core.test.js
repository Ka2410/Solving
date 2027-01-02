import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"template": "https://example.org/{path}?q={query}", "path": "كتاب جديد", "query": "a & b"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["الرابط الناتج", "https://example.org/%D9%83%D8%AA%D8%A7%D8%A8%20%D8%AC%D8%AF%D9%8A%D8%AF?q=a%20%26%20b"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.throws(() => solve({...sample, ...{"template": "javascript:alert({path})"}})); });

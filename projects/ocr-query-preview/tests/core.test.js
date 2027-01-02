import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"text": "卡详情\nفاتورة الكهرباء", "query": "卡"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["مطابقة جزئية", "نعم"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.throws(() => solve({...sample, ...{"query": ""}})); });

test("matches complete word sequences without matching word fragments", () => {
  assert.equal(solve({ text: "فاتورة الكهرباء الشهرية", query: "فاتورة الكهرباء" })[1][1], "نعم");
  assert.equal(solve({ text: "فاتورة الكهرباء", query: "كهرب" })[1][1], "لا");
  assert.throws(() => solve({ text: "abc", query: "!!!" }));
});

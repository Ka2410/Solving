import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"origin": "https://app.example", "allow": "*", "credentials": "no", "allowCred": "false"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["مطابقة الأصل", "متوافق مبدئيًا"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.throws(() => solve({...sample, ...{"origin": "https://app.example/path"}})); });

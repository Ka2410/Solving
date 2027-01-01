import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"ics": "BEGIN:VEVENT\nATTENDEE;ROLE=OPT-PARTICIPANT:mailto:a@example.org\nEND:VEVENT"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["mailto:a@example.org", "OPT-PARTICIPANT"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.deepEqual(solve({...sample, ...{"ics": "BEGIN:VEVENT\nEND:VEVENT"}}), []); });

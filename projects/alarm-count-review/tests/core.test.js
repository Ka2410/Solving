import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"ics": "BEGIN:VEVENT\nBEGIN:VALARM\nTRIGGER:-PT15M\nEND:VALARM\nEND:VEVENT"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["حدث 1", "1 تذكير · بلا وقت 0"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.deepEqual(solve({...sample, ...{"ics": "BEGIN:VEVENT\nBEGIN:VALARM\nEND:VALARM\nEND:VEVENT"}}), [["حدث 1", "1 تذكير · بلا وقت 1"]]); });

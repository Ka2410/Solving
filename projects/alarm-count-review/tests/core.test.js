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

test("handles folded triggers and lowercase component names", () => {
  const ics = "begin:vevent\r\nbegin:valarm\r\ntrigger:-PT\r\n 15M\r\nend:valarm\r\nend:vevent";
  assert.deepEqual(solve({ ics }), [["حدث 1", "1 تذكير · بلا وقت 0"]]);
});
test("empty triggers remain missing and duplicate triggers count once", () => {
  const ics = "BEGIN:VEVENT\nBEGIN:VALARM\nTRIGGER:\nEND:VALARM\nBEGIN:VALARM\nTRIGGER:-PT5M\nTRIGGER:-PT10M\nEND:VALARM\nEND:VEVENT";
  assert.deepEqual(solve({ ics }), [["حدث 1", "2 تذكير · بلا وقت 1"]]);
});
test("rejects incomplete and misplaced components", () => {
  assert.throws(() => solve({ ics: "BEGIN:VEVENT\nBEGIN:VALARM" }));
  assert.throws(() => solve({ ics: "BEGIN:VALARM\nEND:VALARM" }));
  assert.throws(() => solve({ ics: "BEGIN:VEVENT\nEND:VALARM" }));
  assert.throws(() => solve({ ics: "SUMMARY:No event" }));
});

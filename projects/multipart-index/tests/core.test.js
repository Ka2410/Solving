import test from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../core.js';
const sample = {"files": "Film part1.mkv\nFilm part3.mkv"};
test('documented example produces the expected first result', () => {
  assert.deepEqual(solve(sample)[0], ["Film", "الأجزاء 1, 3 · مفقود 2 · تكرار 0"]);
});
test('calculation is deterministic and does not modify input', () => {
  const copy = structuredClone(sample), first = solve(sample);
  assert.ok(Array.isArray(first) && first.length > 0);
  assert.deepEqual(solve(sample),first); assert.deepEqual(sample,copy);
});

test('handles a boundary case', () => { assert.deepEqual(solve({...sample, ...{"files": "Film part1.mkv\nFilm part3.mkv"}})[0], ["Film", "الأجزاء 1, 3 · مفقود 2 · تكرار 0"]); });

test("ignores blank lines and bounds the list", () => {
  assert.deepEqual(solve({ files: "\n  \nFilm part1.mkv" })[0], ["Film", "الأجزاء 1 · مفقود لا يوجد · تكرار 0"]);
  assert.throws(() => solve({ files: "x\n".repeat(2001) }));
});

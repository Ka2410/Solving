import test from "node:test";
import assert from "node:assert/strict";
import { auditPaths } from "../core.js";
test("groups numbered parts within the same folder and reports gaps", () => {
  const r = auditPaths("Film/Film-part1.mkv\nFilm/Film-part3.mkv\nSecond Film/Film-part2.mkv");
  assert.equal(r.groups, 2);
  assert.match(r.entries[0].detail, /فجوات 2/);
  assert.match(r.entries[1].detail, /فجوات 1/);
});
test("recognizes extras and ignores non-video sidecars", () => {
  const r = auditPaths("Film/extras/Interview.mp4\nFilm/Film.srt");
  assert.equal(r.entries[0].kind, "extra");
  assert.equal(r.ignored, 1);
  assert.equal(auditPaths("Other/Film-part1.mkv").groups, 1);
});
test("detects duplicate paths and repeated part numbers", () => {
  const r = auditPaths("Film/A-cd1.mkv\nFilm/A-cd1.mkv");
  assert.equal(r.entries[0].kind, "duplicate");
  assert.match(r.entries[1].detail, /مكرر/);
});
test("supports letter parts and Windows separators", () => {
  assert.equal(auditPaths("Film\\A_part-a.mp4\nFilm\\A_part-b.mp4").groups, 1);
});
test("rejects absolute and traversal paths with physical line numbers", () => {
  for (const p of ["../Film/a.mkv", "C:\\Film\\a.mkv", "/Film/a.mkv"]) {
    assert.throws(() => auditPaths("\n" + p), /السطر 2/);
  }
});
test("bounds input and flags invalid part numbers", () => {
  assert.throws(() => auditPaths("a\n".repeat(2001)));
  assert.equal(auditPaths("Film/A-part0.mkv").entries[0].kind, "warning");
});

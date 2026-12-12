import test from "node:test";
import assert from "node:assert/strict";
import { compareLines, summarizeDiff } from "../diff.js";

test("returns no changes for identical text", () => {
  const result = compareLines("alpha\nbeta", "alpha\nbeta");
  assert.deepEqual(summarizeDiff(result), { same: 2, added: 0, removed: 0 });
});
test("detects additions and removals with original line numbers", () => {
  const result = compareLines("one\ntwo\nthree", "one\nthree\nfour");
  assert.deepEqual(result.map(x => [x.type, x.leftLine, x.rightLine, x.text]), [
    ["same", 1, 1, "one"], ["removed", 2, null, "two"],
    ["same", 3, 2, "three"], ["added", null, 3, "four"]
  ]);
});
test("handles empty documents and trailing newlines", () => {
  assert.deepEqual(compareLines("", "new").map(x => x.type), ["removed", "added"]);
  assert.deepEqual(compareLines("a\n", "a\n").map(x => x.type), ["same", "same"]);
});
test("ignores whitespace without rewriting displayed source", () => {
  const result = compareLines("const x = 1;", "const x=1;", { ignoreWhitespace: true });
  assert.equal(result[0].type, "same");
  assert.equal(result[0].text, "const x=1;");
});
test("rejects invalid inputs and oversized comparisons", () => {
  assert.throws(() => compareLines(null, "x"), TypeError);
  assert.throws(() => compareLines("x\n".repeat(1300), "y\n".repeat(1300)), RangeError);
});
test("does not mutate caller input", () => {
  const left = "a\nb", right = "a\nc";
  compareLines(left, right);
  assert.equal(left, "a\nb");
  assert.equal(right, "a\nc");
});

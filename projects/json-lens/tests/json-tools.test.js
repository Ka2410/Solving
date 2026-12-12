import test from "node:test";
import assert from "node:assert/strict";
import { diffJSON, formatJSON, parseJSON, summarizeDiff } from "../src/json-tools.js";

test("parses objects, arrays, primitives and null", () => {
  assert.deepEqual(parseJSON('{"ok":true,"items":[1,2]}'), { ok: true, items: [1, 2] });
  assert.equal(parseJSON("null"), null);
  assert.equal(parseJSON('"text"'), "text");
});

test("rejects empty and malformed JSON", () => {
  assert.throws(() => parseJSON("  "), /Enter JSON/);
  assert.throws(() => parseJSON('{"broken":'), SyntaxError);
});

test("formats compact JSON with stable indentation", () => {
  assert.equal(formatJSON('{"a":1,"b":[true]}'), '{\n  "a": 1,\n  "b": [\n    true\n  ]\n}');
});

test("returns no differences for deeply equal objects with different key order", () => {
  assert.deepEqual(diffJSON({ b: 2, a: 1 }, { a: 1, b: 2 }), []);
});

test("detects added, removed and changed object properties", () => {
  const changes = diffJSON(
    { keep: 1, remove: true, nested: { value: "old" } },
    { keep: 1, add: "new", nested: { value: "new" } },
  );
  assert.deepEqual(changes.map((item) => [item.path, item.type]), [
    ["/add", "added"],
    ["/nested/value", "changed"],
    ["/remove", "removed"],
  ]);
});

test("compares arrays by index and reports appended and removed items", () => {
  const changes = diffJSON([1, 2, 3], [1, 4]);
  assert.deepEqual(changes.map((item) => [item.path, item.type]), [
    ["/1", "changed"],
    ["/2", "removed"],
  ]);
});

test("escapes JSON Pointer path segments", () => {
  const changes = diffJSON({ "a/b": 1 }, { "a/b": 2 });
  assert.equal(changes[0].path, "/a~1b");
});

test("uses the empty JSON Pointer for a root-level change", () => {
  const changes = diffJSON("before", "after");
  assert.equal(changes[0].path, "");
  assert.equal(changes[0].type, "changed");
});

test("summarizes change types", () => {
  assert.deepEqual(
    summarizeDiff([
      { type: "added" },
      { type: "removed" },
      { type: "changed" },
      { type: "changed" },
    ]),
    { added: 1, removed: 1, changed: 2 },
  );
});

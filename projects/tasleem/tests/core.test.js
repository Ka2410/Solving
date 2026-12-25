import test from "node:test";
import assert from "node:assert/strict";
import { createChecklist, getProgress, normalizeChecklist, buildReport } from "../core.js";

test("default checklist has five focused groups and 25 items", () => {
  const list = createChecklist();
  assert.equal(list.length, 5);
  assert.equal(getProgress(list).total, 25);
  assert.equal(getProgress(list).percent, 0);
});

test("progress counts checked items and rounds percentage", () => {
  const list = createChecklist();
  list[0].items[0].done = true;
  list[0].items[1].done = true;
  assert.deepEqual(getProgress(list), { done: 2, total: 25, percent: 8, remaining: 23 });
});

test("normalization ignores unknown groups and item identifiers", () => {
  const list = normalizeChecklist([{ id: "fake", items: [{ id: "x", done: true }] }, { id: "scope", items: [{ id: "scope-0", done: true }, { id: "unknown", done: true }] }]);
  assert.equal(list.length, 5);
  assert.equal(list[0].items[0].done, true);
  assert.equal(list[0].items[1].done, false);
});

test("report escapes unsafe URL schemes and includes open items and disclaimer", () => {
  const list = createChecklist();
  list[0].items[0].done = true;
  const result = buildReport({ project: "<Site>", liveUrl: "javascript:alert(1)", checklist: list });
  assert.match(result, /مشروع بدون اسم/);
  assert.match(result, /لم يُحدد/);
  assert.match(result, /\[x\] مطابقة التسليم/);
  assert.match(result, /\[ \] توثيق التعديلات/);
  assert.match(result, /لا يثبت وحده القبول التعاقدي/);
});

test("report accepts only HTTP and HTTPS URLs", () => {
  const safe = buildReport({ liveUrl: "https://example.com/path" });
  const unsafe = buildReport({ liveUrl: "data:text/html,hello" });
  assert.match(safe, /https:\/\/example\.com\/path/);
  assert.match(unsafe, /رابط المشروع: لم يُحدد/);
});

test("notes are length-limited and angle brackets are removed", () => {
  const result = buildReport({ notes: "<script>" + "x".repeat(1300) });
  assert.doesNotMatch(result, /<script>/);
  assert.ok(result.length < 3000);
});

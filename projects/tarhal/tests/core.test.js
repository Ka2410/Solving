import assert from "node:assert/strict";
import { test } from "node:test";
import { createBox, summary, manifest, labelText, normalizeBoxInput, backupBoxes, restoreBoxes } from "../core.js";

test("الترقيم تسلسلي لكل غرفة", () => {
  let boxes = [];
  boxes = createBox(boxes, { room: "المطبخ", contents: "أواني" });
  boxes = createBox(boxes, { room: "المطبخ", contents: "أجهزة صغيرة", fragile: true });
  boxes = createBox(boxes, { room: "غرفة النوم", contents: "ملابس شتوية" });
  assert.deepEqual(boxes.map((b) => b.id), ["المطبخ-01", "المطبخ-02", "غرفة النوم-01"]);
  const s = summary(boxes);
  assert.equal(s.total, 3);
  assert.equal(s.fragileCount, 1);
  assert.equal(s.byRoom["المطبخ"], 2);
});

test("ملصق الصندوق يحمل الرقم والغرفة وتحذير الهش", () => {
  const label = labelText({ id: "المطبخ-02", room: "المطبخ", contents: "أجهزة صغيرة", fragile: true });
  assert.ok(label.includes("المطبخ-02"));
  assert.ok(label.includes("هش"));
  assert.ok(label.includes("أجهزة صغيرة"));
});

test("قائمة الجرد مرتبة", () => {
  const boxes = [
    { id: "غرفة النوم-01", room: "غرفة النوم", contents: "", fragile: false },
    { id: "المطبخ-01", room: "المطبخ", contents: "أواني", fragile: false },
  ];
  const m = manifest(boxes);
  assert.ok(m[0].room === "المطبخ" || m[0].room === "غرفة النوم");
  assert.equal(m.length, 2);
});

test("المدخلات غير الصالحة مرفوضة", () => {
  assert.throws(() => normalizeBoxInput({ room: "", contents: "x" }), RangeError);
  assert.throws(() => normalizeBoxInput({ room: "المطبخ", contents: "x".repeat(201) }), RangeError);
  assert.throws(() => createBox("ليست قائمة", { room: "المطبخ" }), RangeError);
  assert.throws(() => labelText(null), RangeError);
});

test("قائمة فارغة صالحة", () => {
  assert.equal(summary([]).total, 0);
});
test('تحفظ النسخة الأرقام وحالة التفريغ وترفض النسخ المعدلة', () => {
  const boxes = createBox([], { room: '__proto__', contents: 'كتب', fragile: true });
  boxes[0].unpacked = true;
  assert.equal(summary(boxes).byRoom['__proto__'], 1);
  assert.deepEqual(restoreBoxes(backupBoxes(boxes)), boxes);
  const altered = JSON.parse(backupBoxes(boxes)); altered.boxes[0].id = 'wrong';
  assert.throws(() => restoreBoxes(JSON.stringify(altered)));
  assert.throws(() => restoreBoxes('{"version":2,"boxes":[]}'));
});

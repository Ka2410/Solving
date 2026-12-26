import assert from "node:assert/strict";
import { test } from "node:test";
import { interpretCareLabel, washText, tumbleText } from "../core.js";

test("غسيل آلي 40° دورة عادية", () => {
  const r = interpretCareLabel({ wash: { type: "tub", temp: 40, extra: "none" }, bleach: "no", tumble: "low", iron: "medium", dry: "p" });
  assert.ok(r.lines[0].text.includes("40"));
  assert.ok(r.lines[0].text.includes("دورة عادية"));
  assert.equal(r.lines.length, 5);
  assert.equal(r.warnings.length, 0);
});

test("غسيل يدوي 40° مع تحذير المجفف", () => {
  const r = interpretCareLabel({ wash: { type: "hand", temp: 40, extra: "none" }, bleach: "nonChlorine", tumble: "normal", iron: "no", dry: "no" });
  assert.ok(r.lines[0].text.includes("يدوي"));
  assert.equal(r.warnings.length, 1);
});

test("حوض مشطوب = لا غسيل بالماء", () => {
  const r = interpretCareLabel({ wash: { type: "none", temp: 40, extra: "none" }, bleach: "no", tumble: "no", iron: "low", dry: "any" });
  assert.ok(r.lines[0].text.startsWith("لا تغسل"));
});

test("شرطتان = دورة لطيفة جدًا وتبييض كلوري مسموح", () => {
  const r = interpretCareLabel({ wash: { type: "tub", temp: 30, extra: "double" }, bleach: "allow", tumble: "flat", iron: "low", dry: "f" });
  assert.ok(r.lines[0].text.includes("لطيفة جدًا"));
  assert.ok(r.lines[1].text.includes("كلور"));
});

test("درجة غير قياسية أو نوع غير معروف مرفوضان", () => {
  assert.throws(() => washText({ type: "tub", temp: 37, extra: "none" }), RangeError);
  assert.throws(() => washText({ type: "shower", temp: 40, extra: "none" }), RangeError);
});

test("أوضاع مجفف غير معروفة مرفوضة", () => {
  assert.throws(() => tumbleText("spin"), RangeError);
});

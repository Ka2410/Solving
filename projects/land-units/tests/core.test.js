import test from "node:test";
import assert from "node:assert/strict";
import { convert, decompose, compose, normalizeUnit } from "../core.js";

test("التعريفات الأساسية: فدان 4200 م² وقيراط 175 م²", () => {
  assert.equal(convert(1, "feddan", "m2"), 4200);
  assert.equal(convert(1, "qirat", "m2"), 175);
  assert.equal(convert(24, "qirat", "feddan"), 1);
});

test("السهم = جزء من أربعة وعشرين من القيراط", () => {
  assert.equal(convert(576, "sahm", "feddan"), 1);
  assert.equal(convert(24, "sahm", "qirat"), 1);
});

test("تحويل إلى أكر: الفدان نحو 1.0378 أكر", () => {
  assert.equal(convert(1, "feddan", "acre"), 1.0378);
});

test("تفكيك 5000 م²: فدان و4 قيراط ونحو 13.71 سهمًا", () => {
  const d = decompose(5000);
  assert.equal(d.feddan, 1);
  assert.equal(d.qirat, 4);
  assert.ok(Math.abs(d.sahm - 13.71) < 0.01);
});

test("دورة التفكيك والتركيب تعيد المساحة تقريبًا", () => {
  const d = decompose(12345.67);
  const back = compose(d.feddan, d.qirat, d.sahm);
  assert.ok(Math.abs(back - 12345.67) < 0.05);
});

test("الأسماء العربية تُقبل بديلًا عن الإنجليزية", () => {
  assert.equal(normalizeUnit("فدان"), "feddan");
  assert.equal(normalizeUnit("قيراط"), "qirat");
  assert.equal(convert("٢", "فدان", "م2"), 8400);
});

test("مدخلات ركيكة ترفض", () => {
  assert.throws(() => convert(-1, "feddan", "m2"), /القيمة/);
  assert.throws(() => convert(1, "جريش", "m2"), /وحدة غير معروفة/);
  assert.throws(() => compose(1, 24, 0), /القيراط/);
});

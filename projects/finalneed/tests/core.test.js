import assert from "node:assert/strict";
import { test } from "node:test";
import { finalNeed, currentGrade, validateItems, messageFor } from "../core.js";

const items = [{ score: 75, weight: 30 }, { score: 80, weight: 30 }];

test("المثال القياسي: هدف 80 مع نهائي 40٪ يتطلب 83.75", () => {
  const r = finalNeed(items, 40, 80);
  assert.equal(r.current, 46.5);
  assert.equal(r.need, 83.75);
  assert.equal(r.verdict, "possible");
});

test("هدف 100 مع درجات متوسطة = مستحيل", () => {
  assert.equal(finalNeed(items, 40, 100).verdict, "impossible");
});

test("هدف منخفض محقق مسبقًا = مضمون", () => {
  const r = finalNeed(items, 40, 40);
  assert.equal(r.verdict, "secured");
  assert.ok(r.need < 0);
});

test("مجموع الأوزان لا يساوي 100 يُرفض", () => {
  assert.throws(() => finalNeed([{ score: 75, weight: 30 }], 40, 80), RangeError);
  assert.throws(() => finalNeed(items, 50, 80), RangeError);
});

test("وزن نهائي 0 أو 100 مرفوض", () => {
  assert.throws(() => finalNeed(items, 0, 80), RangeError);
  assert.throws(() => finalNeed(items, 100, 80), RangeError);
});

test("درجات خارج 0-100 مرفوضة", () => {
  assert.throws(() => finalNeed([{ score: 120, weight: 60 }], 40, 80), RangeError);
  assert.throws(() => finalNeed([{ score: -5, weight: 60 }], 40, 80), RangeError);
});

test("نهائي 100٪ فقط: المطلوب = الهدف نفسه", () => {
  const r = finalNeed([], 100, 75);
  assert.equal(r.need, 75);
  assert.equal(r.verdict, "possible");
});

test("currentGrade يحسب المرجح", () => {
  assert.equal(currentGrade(items, 40), 46.5);
});

test("validateItems يتحقق من الهدف", () => {
  assert.throws(() => validateItems(items, 40, 150), RangeError);
});

test("الرسائل مفهومة لكل حالة", () => {
  assert.match(messageFor(finalNeed(items, 40, 80), 80), /83.75/);
  assert.match(messageFor(finalNeed(items, 40, 100), 100), /مستحيل/);
  assert.match(messageFor(finalNeed(items, 40, 40), 40), /مضمون/);
});

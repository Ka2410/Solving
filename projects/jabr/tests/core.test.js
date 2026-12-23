import assert from "node:assert/strict";
import { test } from "node:test";
import { simplifySqrt, repeatingToFraction, mixedFromFraction, gcd } from "../core.js";

test("√72 = 6√2 (إخراج أكبر مربع كامل)", () => {
  assert.deepEqual(simplifySqrt(72), { coef: 6, radicand: 2 });
});

test("√50 = 5√2 و√16 = 4 و√7 يبقى كما هو", () => {
  assert.deepEqual(simplifySqrt(50), { coef: 5, radicand: 2 });
  assert.deepEqual(simplifySqrt(16), { coef: 4, radicand: 1 });
  assert.deepEqual(simplifySqrt(7), { coef: 1, radicand: 7 });
});

test("0.3(3) = 1/3", () => {
  assert.deepEqual(repeatingToFraction("0.3(3)"), { num: 1, den: 3 });
});

test("0.1(6) = 1/6", () => {
  assert.deepEqual(repeatingToFraction("0.1(6)"), { num: 1, den: 6 });
});

test("0.(9) = 1/1 (مساواة رياضية صادقة)", () => {
  assert.deepEqual(repeatingToFraction("0.(9)"), { num: 1, den: 1 });
});

test("0.25 = 1/4 والسالب −0.3(3) = −1/3", () => {
  assert.deepEqual(repeatingToFraction("0.25"), { num: 1, den: 4 });
  assert.deepEqual(repeatingToFraction("-0.3(3)"), { num: -1, den: 3 });
});

test("1.2(34) = 611/495", () => {
  assert.deepEqual(repeatingToFraction("1.2(34)"), { num: 611, den: 495 });
});

test("7/3 مختلط = 2 و1/3", () => {
  const m = mixedFromFraction(7, 3);
  assert.equal(m.whole, 2);
  assert.equal(m.num, 1);
  assert.equal(m.den, 3);
});

test("−9/6 = −3/2 = −1½", () => {
  const m = mixedFromFraction(-9, 6);
  assert.deepEqual(m.improper, { num: -3, den: 2 });
  assert.equal(m.sign, -1);
  assert.equal(m.whole, 1);
  assert.equal(m.num, 1);
  assert.equal(m.den, 2);
});

test("gcd(15, 90) = 15", () => {
  assert.equal(gcd(15, 90), 15);
});

test("رفض الجذر السالب والكسري", () => {
  assert.throws(() => simplifySqrt(-4), RangeError);
  assert.throws(() => simplifySqrt(2.5), RangeError);
});

test("رفض الصيغ غير الصحيحة للعشري الدوري", () => {
  assert.throws(() => repeatingToFraction("abc"), RangeError);
});

test("رفض المقام الصفري والبسط الكسري", () => {
  assert.throws(() => mixedFromFraction(1, 0), RangeError);
  assert.throws(() => mixedFromFraction(1.5, 2), RangeError);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { SIZE_TABLE, lookupByLength, sizeReport, measureSteps, MIN_CM, MAX_CM } from "../core.js";

test("الجدول مرتب ومتصل بخطوة 0.5", () => {
  for (let i = 1; i < SIZE_TABLE.length; i++) {
    assert.equal(SIZE_TABLE[i].cm - SIZE_TABLE[i - 1].cm, 0.5);
    assert.ok(SIZE_TABLE[i].eu > SIZE_TABLE[i - 1].eu);
  }
  assert.equal(SIZE_TABLE.length, 19);
});

test("26 سم = EU 40 / UK 6.5 / US رجالي 7.5 / US نسائي 9", () => {
  const row = lookupByLength(26.0);
  assert.equal(row.eu, 40);
  assert.equal(row.uk, 6.5);
  assert.equal(row.usm, 7.5);
  assert.equal(row.usw, 9);
  assert.equal(row.jp, 26);
});

test("أقرب خطوة تُختار تلقائيًا", () => {
  assert.equal(lookupByLength(26.2).cm, 26.0);
  assert.equal(lookupByLength(26.3).cm, 26.5);
  assert.equal(lookupByLength(26.2).shifted, true);
  assert.equal(lookupByLength(26.0).shifted, false);
});

test("حدود الجدول تُقبل وتُرفض خارجها", () => {
  assert.equal(lookupByLength(MIN_CM).cm, 22.0);
  assert.equal(lookupByLength(MAX_CM).cm, 31.0);
  assert.throws(() => lookupByLength(21), RangeError);
  assert.throws(() => lookupByLength(33), RangeError);
  assert.throws(() => lookupByLength("abc"), RangeError);
});

test("تقرير القياس يتضمن نصائح", () => {
  const rep = sizeReport(25);
  assert.ok(rep.advice.length >= 3);
  assert.ok(rep.advice.some((a) => a.includes("مساءً")));
});

test("خطوات القياس كاملة", () => {
  assert.equal(measureSteps().length, 5);
});

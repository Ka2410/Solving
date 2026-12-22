import assert from "node:assert/strict";
import { test } from "node:test";
import { grams, tablespoons, teaspoons, fractionCups, INGREDIENTS } from "../core.js";

test("كوبان دقيق = 240 جرام", () => {
  assert.equal(grams('flour', 2), 240);
});

test("كوب سكر = 200 جرام بينما كوب دقيق = 120", () => {
  assert.equal(grams('sugar', 1), 200);
  assert.equal(grams('flour', 1), 120);
});

test("8 ملاعق كبيرة زبدة = نصف كوب = 114 جرام", () => {
  assert.equal(tablespoons('butter', 8), 114);
});

test("ملعقة صغيرة واحدة = 1/48 كوب = 5 جم ماء", () => {
  assert.equal(teaspoons('water', 1), 5);
  assert.equal(teaspoons('water', 48), 240);
});

test("نصف كوب عسل = 170 جرام", () => {
  assert.equal(fractionCups('honey', 1, 2), 170);
});

test("ثلث كوب كاكاو = 28 جرام (85/3 مقربًا)", () => {
  assert.equal(fractionCups('cocoa', 1, 3), 28);
});

test("مكوّن غير معروف مرفوض", () => {
  assert.throws(() => grams('unicorn', 1), RangeError);
});

test("كميات غير موجبة مرفوضة", () => {
  assert.throws(() => grams('flour', 0), RangeError);
  assert.throws(() => tablespoons('flour', -1), RangeError);
  assert.throws(() => fractionCups('flour', 1, 0), RangeError);
});

test("الجداول مكتملة: كل مكوّن له كثافة موجبة", () => {
  for (const v of Object.values(INGREDIENTS)) assert.ok(v > 0);
});

test("الموائع أثقل من الدقيق حجمًا مقابل حجم", () => {
  assert.ok(INGREDIENTS.milk > INGREDIENTS.flour);
  assert.ok(INGREDIENTS.honey > INGREDIENTS.oil);
});

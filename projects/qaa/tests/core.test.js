import assert from "node:assert/strict";
import { test } from "node:test";
import { capacity, areaFor, capacityTable, LAYOUTS } from "../core.js";

test("120 م² بترتيب الوليمة = 108 ضيفًا", () => {
  assert.equal(capacity(120, 'banquet'), 108);
});

test("120 م² بترتيب الكوكتيل = 214 ضيفًا", () => {
  assert.equal(capacity(120, 'cocktail'), 214);
});

test("المساحة المطلوبة لـ150 كوكتيل مع 20 م² إضافية = 104 م²", () => {
  assert.equal(areaFor(150, 'cocktail', 20), 104);
});

test("المساحة المطلوبة لـ100 وليمة بلا إضافات = 112 م²", () => {
  assert.equal(areaFor(100, 'banquet'), 112);
});

test("جدول السعة يغطي كل الترتيبات ويتناقص مع رفاهية الترتيب", () => {
  const t = capacityTable(120);
  assert.equal(Object.keys(t).length, Object.keys(LAYOUTS).length);
  assert.ok(t.cocktail > t.theater);
  assert.ok(t.theater > t.banquet);
  assert.ok(t.banquet > t.classroom);
});

test("خصم المنصة يقلل السعة", () => {
  assert.ok(capacity(120, 'banquet', 20) < capacity(120, 'banquet'));
});

test("مساحة غير كافية مرفوضة", () => {
  assert.throws(() => capacity(10, 'banquet', 20), RangeError);
});

test("ترتيب غير معروف مرفوض", () => {
  assert.throws(() => capacity(100, 'pyramid'), RangeError);
  assert.throws(() => areaFor(50, 'pyramid'), RangeError);
});

test("صفر ضيوف مرفوض", () => {
  assert.throws(() => areaFor(0, 'banquet'), RangeError);
});

test("معاملات الترتيب متسقة وتصاعدية", () => {
  const vals = Object.values(LAYOUTS).map(L => L.m2);
  for (const v of vals) assert.ok(v > 0);
  assert.ok(vals[0] < vals[vals.length - 1]);
});

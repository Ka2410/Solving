import assert from "node:assert/strict";
import { test } from "node:test";
import { ITEMS, findItem, daysElapsed, storageStatus, categories, storageRules, parseISO } from "../core.js";

test("المكتبة تغطي أكثر من 20 صنفًا و5 فئات", () => {
  assert.ok(ITEMS.length >= 20);
  assert.ok(categories().length >= 5);
});

test("البحث بالضبط والجزئي", () => {
  assert.equal(findItem("أرز مطبوخ").length, 1);
  assert.ok(findItem("لحم").length >= 2);
  assert.throws(() => findItem(""), RangeError);
  assert.equal(findItem("صنف غير موجود").length, 0);
});

test("فرق الأيام عبر التواريخ", () => {
  assert.equal(daysElapsed("2026-12-20", "2026-12-24"), 4);
  assert.throws(() => daysElapsed("2026-12-25", "2026-12-24"), RangeError);
  assert.throws(() => parseISO("24/12/2026"), RangeError);
});

test("دجاج نيء منذ 3 أيام = تجاوز التوصية (حد يومين)", () => {
  const item = findItem("دجاج نيء")[0];
  const s = storageStatus(item, "2026-12-21", "2026-12-24");
  assert.equal(s.verdict, "تجاوز التوصية");
  assert.equal(s.daysLeft, -1);
});

test("أرز مطبوخ منذ يومين = جيد ومتبقٍ يومان", () => {
  const item = findItem("أرز مطبوخ")[0];
  const s = storageStatus(item, "2026-12-22", "2026-12-24");
  assert.equal(s.verdict, "جيد");
  assert.equal(s.daysLeft, 2);
});

test("يوم أخير يظهر استهلك اليوم", () => {
  const item = findItem("لحم مطبوخ")[0];
  const s = storageStatus(item, "2026-12-20", "2026-12-24");
  assert.equal(s.verdict, "استهلك اليوم");
});

test("أصناف بلا ثلاجة تعيد ملاحظتها", () => {
  const item = findItem("بطاطس")[0];
  const s = storageStatus(item, "2026-12-24", "2026-12-24");
  assert.equal(s.verdict, "لا ثلاجة");
  assert.equal(s.message, item.note);
});

test("فريزر الدجاج النيء 9 شهور موثق", () => {
  const item = findItem("دجاج نيء")[0];
  assert.equal(item.freezerMonths, 9);
});

test("قواعد التخزين تشمل برودة الطبخ والارتياب", () => {
  const rules = storageRules().join(" ");
  assert.ok(rules.includes("ساعتين"));
  assert.ok(rules.includes("فارمه") || rules.includes("الارتياب") || rules.includes("شك"));
});

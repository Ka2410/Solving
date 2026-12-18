import test from "node:test";
import assert from "node:assert/strict";
import { EGYPT_BUTAGAZ_2026_12, KWH_PER_KG_LPG, pricePerKg, monthlyCost, compareCylinders, weeksLeft } from "../core.js";

test("أسعار ديسمبر 2026 الموثقة: 12.5كجم = 300ج و25كجم = 600ج", () => {
  assert.deepEqual(EGYPT_BUTAGAZ_2026_12.cylinders, [
    { kg: 12.5, egp: 300 },
    { kg: 25, egp: 600 },
  ]);
  assert.equal(EGYPT_BUTAGAZ_2026_12.effectiveFrom, "2026-12-10");
});

test("سعر الكيلو للأسطوانتين متساوٍ تقريبًا في التسعير الرسمي", () => {
  const [small, large] = EGYPT_BUTAGAZ_2026_12.cylinders;
  assert.ok(Math.abs(small.egp / small.kg - large.egp / large.kg) < 0.5);
});

test("سعر الكيلو يحسب بشكل صحيح", () => {
  assert.ok(Math.abs(pricePerKg(300, 12.5) - 24) < 1e-9);
});

test("التكلفة الشهرية = أسبوعي × 52 ÷ 12", () => {
  assert.ok(Math.abs(monthlyCost(1, 24) - 1 * 52 / 12 * 24) < 1e-9);
});

test("مقارنة الأسطوانات ترتب تصاعديًا وتحدد الأفضل", () => {
  const rows = compareCylinders([{ kg: 12.5, egp: 300 }, { kg: 25, egp: 580 }]);
  assert.equal(rows[0].kg, 25);
  assert.equal(rows[0].isBest, true);
  assert.ok(rows[0].savingVsWorst > 0);
  assert.equal(rows[1].savingVsWorst, 0);
});

test("الوزن المتبقي يحسب بالأسابيع مع التقريب لأعلى", () => {
  assert.equal(weeksLeft(6, 1.5), 4);
});

test("المدخلات الرديئة ترفض", () => {
  assert.throws(() => pricePerKg(-5, 12.5), /السعر/);
  assert.throws(() => pricePerKg("", 12.5), /السعر/);
  assert.throws(() => pricePerKg("   ", 12.5), /السعر/);
  assert.throws(() => pricePerKg(300, ""), /الوزن/);
  assert.throws(() => monthlyCost("", 24), /أسبوعي/);
  assert.throws(() => pricePerKg(300, 0), /الوزن/);
  assert.throws(() => monthlyCost(0, 24), /أسبوعي/);
  assert.throws(() => compareCylinders([]), /أسطوانة/);
  assert.throws(() => weeksLeft(-1, 1), /المتبقي/);
});

test("الأرقام العربية تُقبل", () => {
  assert.ok(Math.abs(pricePerKg("٣٠٠", "١٢.٥") - 24) < 1e-9);
});

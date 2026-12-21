import test from "node:test";
import assert from "node:assert/strict";
import { LAW_14_2025, gratuityMonths, gratuityAmount, breakdown, eligibilitySummary } from "../core.js";

test("قاعدة القانون: 5 سنوات أولى بنصف شهر ثم شهر كامل", () => {
  assert.equal(LAW_14_2025.firstYears, 5);
  assert.equal(LAW_14_2025.rateFirst, 0.5);
  assert.equal(LAW_14_2025.rateAfter, 1.0);
  assert.equal(LAW_14_2025.effectiveFrom, "2025-09-01");
});

test("3 سنوات = 1.5 شهر أجر", () => {
  assert.equal(gratuityMonths(3), 1.5);
});

test("10 سنوات = 7.5 شهر أجر (2.5 + 5)", () => {
  assert.equal(gratuityMonths(10), 7.5);
});

test("كسور السنة تُحسب بالتناسب: 6.5 سنة = 4 أشهر أجر", () => {
  assert.equal(gratuityMonths(6.5), 4.0);
});

test("أجر 6000 عن 10 سنوات = 45000 ج", () => {
  assert.ok(Math.abs(gratuityAmount(6000, 10) - 45000) < 1e-9);
});

test("التفصيل يفصل المرحلتين", () => {
  const b = breakdown(6000, 10);
  assert.ok(Math.abs(b.firstPhase.amount - 15000) < 1e-9);
  assert.ok(Math.abs(b.secondPhase.amount - 30000) < 1e-9);
  assert.equal(b.secondPhase.years, 5);
});

test("ما دون 5 سنوات يبقى كله في المرحلة الأولى", () => {
  const b = breakdown(6000, 3);
  assert.equal(b.firstPhase.years, 3);
  assert.equal(b.secondPhase.years, 0);
});

test("المدخلات الرديئة ترفض", () => {
  assert.throws(() => gratuityAmount("", 5), /أجر/);
  assert.throws(() => gratuityAmount(6000, ""), /سنوات/);
  assert.throws(() => gratuityAmount(-100, 5), /أجر/);
  assert.throws(() => gratuityMonths(0), /سنوات/);
  assert.throws(() => breakdown(null, 5), /أجر/);
});

test("الأرقام العربية تُقبل", () => {
  assert.ok(Math.abs(gratuityAmount("٦٠٠٠", "١٠") - 45000) < 1e-9);
});

test("ملخص الاستحقاق نص معلوماتي صريح", () => {
  assert.match(eligibilitySummary(), /التأمينات/);
});
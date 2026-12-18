import test from "node:test";
import assert from "node:assert/strict";
import { EGYPT_INITIATIVE_2026, monthlyInstallment, mortgageSummary, rentCompare } from "../core.js";

test("معايير المبادرة المعبأة: 8% و20 سنة ومقدم 30%", () => {
  assert.equal(EGYPT_INITIATIVE_2026.ratePct, 8);
  assert.equal(EGYPT_INITIATIVE_2026.maxYears, 20);
  assert.equal(EGYPT_INITIATIVE_2026.downPct, 30);
});

test("صيغة القسط الثابت: 100 ألف بـ12% لسنة = 8884.88 ج", () => {
  assert.ok(Math.abs(monthlyInstallment(100000, 12, 1) - 8884.8788) < 0.01);
});

test("الفائدة الصفرية تقسم بالتساوي", () => {
  assert.ok(Math.abs(monthlyInstallment(100000, 0, 10) - 833.3333) < 0.01);
});

test("وحدة بمليون بمعايير المبادرة: تمويل 700 ألف وقسط معقول", () => {
  const s = mortgageSummary(1000000);
  assert.ok(Math.abs(s.loan - 700000) < 1e-6);
  assert.ok(Math.abs(s.downPayment - 300000) < 1e-6);
  assert.ok(s.monthly > 5000 && s.monthly < 6500);
  assert.equal(s.months, 240);
});

test("إجمالي الفوائد = المدفوع ناقص التمويل", () => {
  const s = mortgageSummary(1000000);
  assert.ok(Math.abs(s.totalPaid - s.monthly * 240) < 1e-6);
  assert.ok(Math.abs(s.totalInterest - (s.totalPaid - 700000)) < 1e-6);
  assert.ok(s.totalInterest > 0);
});

test("المقارنة بالأيجار تعرض الفرق بوضوح", () => {
  const s = mortgageSummary(1000000);
  const above = rentCompare(s, 5000);
  assert.equal(above.diff, s.monthly - 5000);
  assert.match(above.verdict, /أعلى/);
  assert.match(rentCompare(s, 99999).verdict, /أقل من أو يساوي/);
});

test("المدخلات الرديئة ترفض", () => {
  assert.throws(() => mortgageSummary(""), /سعر الوحدة/);
  assert.throws(() => mortgageSummary(1000000, 100), /المقدم/);
  assert.throws(() => mortgageSummary(1000000, 0, 8, 0), /المدة/);
  assert.throws(() => monthlyInstallment(0, 8, 20), /التمويل/);
  assert.throws(() => rentCompare({ monthly: 5000 }, ""), /الإيجار/);
});

test("الأرقام العربية تُقبل", () => {
  assert.ok(Math.abs(monthlyInstallment("١٠٠٠٠٠", "١٢", "١") - 8884.8788) < 0.01);
});
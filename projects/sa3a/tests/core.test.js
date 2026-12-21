import assert from "node:assert/strict";
import { test } from "node:test";
import { hourlyRate, monthlyIncomeAt } from "../core.js";

test("مثال المرجع: هدف 6000 + مصاريف 1500 على 920 ساعة فوترة بهامش 15٪ = 112.5", () => {
  const r = hourlyRate({ targetMonthly: 6000, monthlyCosts: 1500, weeksPerYear: 46, hoursPerWeek: 20 });
  assert.equal(r.rate, 112.5);
  assert.equal(r.billableHours, 920);
  assert.equal(r.advisory, null);
});

test("السعر يقبل تقريبًا لأعلى على 0.25", () => {
  const r = hourlyRate({ targetMonthly: 1000, monthlyCosts: 0, weeksPerYear: 52, hoursPerWeek: 10 });
  assert.ok(Math.abs(r.rate - Math.ceil(r.rate * 4) / 4) < 1e-9);
});

test("تنبيه ساعات الفوترة غير الواقعية (فوق 30)", () => {
  const r = hourlyRate({ targetMonthly: 5000, monthlyCosts: 0, weeksPerYear: 48, hoursPerWeek: 40 });
  assert.ok(r.advisory && r.advisory.length > 10);
});

test("الدخل الشهري من سعر معين", () => {
  const m = monthlyIncomeAt({ rate: 100, weeksPerYear: 46, hoursPerWeek: 20 });
  assert.equal(m, 7666.67);
});

test("الهامش الصفري يعطي الحد الأدنى المجرد", () => {
  const r = hourlyRate({ targetMonthly: 9200, monthlyCosts: 0, weeksPerYear: 46, hoursPerWeek: 20, bufferPct: 0 });
  assert.equal(r.rate, 120);
});

test("أسابيع العمل خارج 1-52 مرفوضة", () => {
  assert.throws(() => hourlyRate({ targetMonthly: 100, weeksPerYear: 0, hoursPerWeek: 10 }), RangeError);
  assert.throws(() => hourlyRate({ targetMonthly: 100, weeksPerYear: 60, hoursPerWeek: 10 }), RangeError);
});

test("قيم سالبة مرفوضة", () => {
  assert.throws(() => hourlyRate({ targetMonthly: -1, weeksPerYear: 46, hoursPerWeek: 10 }), RangeError);
  assert.throws(() => monthlyIncomeAt({ rate: -5, weeksPerYear: 46, hoursPerWeek: 10 }), RangeError);
});

test("ساعات فوترة صفر مرفوضة", () => {
  assert.throws(() => hourlyRate({ targetMonthly: 100, weeksPerYear: 46, hoursPerWeek: 0 }), RangeError);
});

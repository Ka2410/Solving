import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeOffer, annualCash, annualValue, workDaysPerYear, remoteSavings, compare } from "../core.js";

const A = {
  label: "شركة أ", monthlyBase: 12000, monthlyHousing: 2000, monthlyTransport: 500, monthlyOther: 0,
  annualBonusPercent: 10, medicalAnnual: 6000, paidLeaveDays: 21, daysPerWeek: 5,
  remoteDaysPerMonth: 4, dailyCommuteCost: 40,
};
const B = {
  label: "شركة ب", monthlyBase: 13500, monthlyHousing: 0, monthlyTransport: 0, monthlyOther: 500,
  annualBonusPercent: 0, medicalAnnual: 3000, paidLeaveDays: 15, daysPerWeek: 5,
  remoteDaysPerMonth: 0, dailyCommuteCost: 60,
};

test("النقد السنوي: شهري × 12 زائد نسبة المكافأة من الأساسي", () => {
  assert.equal(annualCash(A), (12000 + 2000 + 500 + 0) * 12 + 12000 * 12 * 0.10);
  assert.equal(annualCash(B), (13500 + 0 + 0 + 500) * 12);
});

test("أيام العمل السنوية: 52 أسبوعًا ناقص الإجازات", () => {
  assert.equal(workDaysPerYear(A), 52 * 5 - 21);
  assert.equal(workDaysPerYear({ ...B, daysPerWeek: 6, paidLeaveDays: 300 }), 52 * 6 - 300);
});

test("توفير التنقل في أيام العمل عن بُعد", () => {
  assert.equal(remoteSavings(A), 4 * 12 * 40);
  assert.equal(remoteSavings(B), 0);
});

test("القيمة السنوية الإجمالية وقيمة يوم العمل", () => {
  const va = annualValue(A);
  const cashA = annualCash(A);
  assert.equal(va.total, cashA + 6000 + 1920);
  assert.equal(va.perWorkDay, Math.round(va.total / (52 * 5 - 21)));
  const vb = annualValue(B);
  assert.equal(vb.total, annualCash(B) + 3000 + 0);
});

test("المقارنة بندًا بندًا مع فائز وفرق صريح", () => {
  const c = compare(A, B);
  assert.equal(c.rows.length, 7);
  assert.equal(c.rows[0].name.includes("النقد"), true);
  // شركة أ: نقد (14500×12+14400=188400) + 6000 + 1920 = 196320
  // شركة ب: نقد 168000 + 3000 = 171000
  assert.equal(c.a.total, 196320);
  assert.equal(c.b.total, 171000);
  assert.equal(c.winner, "a");
  assert.equal(c.totalDiff, 25320);
});

test("التعادل يعيد winner=null", () => {
  const c = compare(A, A);
  assert.equal(c.winner, null);
  assert.equal(c.totalDiff, 0);
});

test("التحقق: رفض السالب والمدى الخاطئ", () => {
  assert.throws(() => normalizeOffer({ ...A, monthlyBase: -1 }), RangeError);
  assert.throws(() => normalizeOffer({ ...A, annualBonusPercent: 300 }), RangeError);
  assert.throws(() => normalizeOffer({ ...A, daysPerWeek: 9 }), RangeError);
  assert.throws(() => normalizeOffer({ ...A, paidLeaveDays: 400 }), RangeError);
  assert.throws(() => normalizeOffer({ ...A, remoteDaysPerMonth: 40 }), RangeError);
  assert.throws(() => normalizeOffer(null), TypeError);
  const ok = normalizeOffer({ ...A, monthlyBase: undefined });
  assert.equal(ok.monthlyBase, 0); // الحقول الغائبة = صفر
});

test("تكافؤ الحقول الغائبة والصفر يعطي نتائج ثابتة", () => {
  const bare = normalizeOffer({ monthlyBase: 10000 });
  assert.equal(annualCash(bare), 120000);
  assert.equal(annualValue(bare).total, 120000);
});

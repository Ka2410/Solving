import test from "node:test";
import assert from "node:assert/strict";
import { computeRate, formatEGP } from "../core.js";

test("الأجر الفعلي يحسب من كل الساعات لا الفواترة فقط", () => {
  const r = computeRate({ fee: 15000, billableHours: 60, hiddenHours: 25, expenses: 1500, targetIncome: 12000, workingDays: 22, hoursPerDay: 8 });
  assert.equal(r.effectiveRate, 176.47);   // 15000 / 85
  assert.equal(r.nominalRate, 250);        // 15000 / 60
  assert.equal(r.totalHours, 85);
  assert.equal(r.hiddenShare, 29);
});

test("الأرضية الدنيا من الدخل المستهدف والمصروفات", () => {
  const r = computeRate({ fee: 15000, billableHours: 60, hiddenHours: 25, expenses: 1500, targetIncome: 12000, workingDays: 22, hoursPerDay: 8 });
  assert.equal(r.floorRate, 76.7);         // (12000+1500) / 176
  assert.equal(r.monthlyCapacity, 176);
  assert.equal(r.meetsFloor, true);
  assert.equal(r.gapPerHour, 99.77);
});

test("مشروع أجره تحت الأرضية يظهر بالفجوة السالبة", () => {
  const r = computeRate({ fee: 5000, billableHours: 60, hiddenHours: 40, expenses: 1500, targetIncome: 12000, workingDays: 22, hoursPerDay: 8 });
  assert.equal(r.effectiveRate, 50);
  assert.equal(r.meetsFloor, false);
  assert.equal(r.gapPerHour, -26.7);
  assert.equal(r.feeToMeetFloor, 767045); // (13500/176)×100 ساعة ≈ 7670.45 جنيه بالقروش
});

test("لا ساعات مخفية: الفعلي = الظاهر", () => {
  const r = computeRate({ fee: 8000, billableHours: 40, hiddenHours: 0, expenses: 0, targetIncome: 0, workingDays: 20, hoursPerDay: 8 });
  assert.equal(r.effectiveRate, r.nominalRate);
  assert.equal(r.effectiveRate, 200);
});

test("المدخلات غير الصالحة تُرفض", () => {
  assert.throws(() => computeRate(null));
  assert.throws(() => computeRate({ fee: 0, billableHours: 60, hiddenHours: 25, expenses: 0, targetIncome: 0, workingDays: 22, hoursPerDay: 8 }));
  assert.throws(() => computeRate({ fee: 1000, billableHours: 0, hiddenHours: 25, expenses: 0, targetIncome: 0, workingDays: 22, hoursPerDay: 8 }));
  assert.throws(() => computeRate({ fee: 1000, billableHours: 60, hiddenHours: 25, expenses: 0, targetIncome: 0, workingDays: 0, hoursPerDay: 8 }));
  assert.throws(() => computeRate({ fee: 1000, billableHours: 60, hiddenHours: 25, expenses: 0, targetIncome: 0, workingDays: 32, hoursPerDay: 8 }));
  assert.throws(() => computeRate({ fee: 1000, billableHours: 60, hiddenHours: 25, expenses: 0, targetIncome: 0, workingDays: 22, hoursPerDay: 17 }));
  assert.throws(() => computeRate({ fee: 1000, billableHours: 60, hiddenHours: 25, expenses: 0, targetIncome: 0, workingDays: 22.5, hoursPerDay: 8 }));
  assert.throws(() => computeRate({ fee: "abc", billableHours: 60, hiddenHours: 25, expenses: 0, targetIncome: 0, workingDays: 22, hoursPerDay: 8 }));
});

// Intl قد يدرج مسافة غير فاصلة (U+00A0) بعد رمز العملة؛ نطبّعها قبل المقارنة
test("تنسيق الجنيه", () => {
  const fmt = (pia) => formatEGP(pia, "en-EG").replace(/\u00A0/g, " ");
  assert.equal(fmt(25000), "EGP 250.00");
  assert.equal(fmt(17647), "EGP 176.47");
  assert.throws(() => formatEGP(Number.NaN));
});

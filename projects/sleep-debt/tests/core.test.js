import test from "node:test";
import assert from "node:assert/strict";
import { validateNight, validateNights, sleepSummary, repaymentPlan, formatHours, MIN_TARGET_HOURS } from "../core.js";

test("التحقق من الليلة الواحدة", () => {
  assert.deepEqual(validateNight({ date: "2026-12-26", slept: 6.5 }), { date: "2026-12-26", slept: 6.5 });
  assert.throws(() => validateNight({ date: "26-12-2026", slept: 7 }));
  assert.throws(() => validateNight({ date: "2026-12-26", slept: 25 }));
  assert.throws(() => validateNight({ date: "2026-12-26", slept: -1 }));
  assert.throws(() => validateNight({ slept: 7 }));
});

test("التحقق من الأسبوع", () => {
  const week = [
    { date: "2026-12-21", slept: 7 },
    { date: "2026-12-22", slept: 6 },
    { date: "2026-12-23", slept: 5.5 },
  ];
  assert.equal(validateNights(week).length, 3);
  assert.throws(() => validateNights([...week, { date: "2026-12-21", slept: 8 }]));
  assert.throws(() => validateNights("week"));
  assert.equal(validateNights([]).length, 0);
});

test("ملخص الأسبوع يحسب الدين", () => {
  const week = [
    { date: "2026-12-21", slept: 7 },
    { date: "2026-12-22", slept: 6 },
    { date: "2026-12-23", slept: 5.5 },
    { date: "2026-12-24", slept: 8 },
    { date: "2026-12-25", slept: 6 },
    { date: "2026-12-26", slept: 7 },
    { date: "2026-12-27", slept: 6.5 },
  ];
  const s = sleepSummary(week);
  assert.equal(s.count, 7);
  assert.equal(s.totalSlept, 46);
  assert.equal(s.targetTotal, 49);
  assert.equal(s.debt, 3);
  assert.equal(s.avg, 6.6);
  assert.equal(s.shortNights, 4);
  assert.equal(s.overNights, 0);
  assert.equal(s.longest.slept, 8);
  assert.equal(s.shortest.slept, 5.5);
  const none = sleepSummary([{ date: "2026-12-21", slept: 9 }]);
  assert.equal(none.debt, 0);
  assert.equal(sleepSummary([{ date: "2026-12-21", slept: 5 }], 7).debt, 2);
  assert.equal(MIN_TARGET_HOURS, 7);
});

test("خطة السداد", () => {
  assert.deepEqual(repaymentPlan(0), { nights: 0, extra: 0, totalExtra: 0 });
  const p = repaymentPlan(3, 0.5);
  assert.equal(p.nights, 6);
  assert.equal(p.totalExtra, 3);
  assert.equal(repaymentPlan(1, 1).nights, 1);
  assert.throws(() => repaymentPlan(-1));
  assert.throws(() => repaymentPlan(2, 0));
  assert.throws(() => repaymentPlan(2, 5));
});

test("تنسيق الساعات", () => {
  assert.equal(formatHours(7), "7 ساعة");
  assert.equal(formatHours(6.5), "6 ساعة و30 دقيقة");
  assert.equal(formatHours(0.25), "15 دقيقة");
});

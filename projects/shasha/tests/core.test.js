import test from "node:test";
import assert from "node:assert/strict";
import { AAP_GUIDANCE, validateAge, guidanceFor, effectiveLimitHours, dailyStatus, weekSummary } from "../core.js";

test("تحديد الفئة العمرية عند الحدود", () => {
  assert.equal(guidanceFor(0).label, "أقل من 18 شهرًا");
  assert.equal(guidanceFor(1.4).label, "أقل من 18 شهرًا");
  assert.equal(guidanceFor(1.5).label, "من 18 إلى 24 شهرًا");
  assert.equal(guidanceFor(2).label, "من سنتين إلى 5 سنوات");
  assert.equal(guidanceFor(5).label, "من سنتين إلى 5 سنوات");
  assert.equal(guidanceFor(5.1).label, "من سنتين إلى 5 سنوات"); // ما زال تحت 6
  assert.equal(guidanceFor(6).label, "من 6 سنوات إلى 17 سنة");
  assert.equal(guidanceFor(12).label, "من 6 سنوات إلى 17 سنة");
  assert.equal(AAP_GUIDANCE.length, 4);
});

test("الحد الفعلي: مضمون للأصغر ومن الوالدين للأكبر", () => {
  assert.equal(guidanceFor(3).hours, 1);
  assert.equal(guidanceFor(1).hours, 0);
  assert.equal(guidanceFor(8).hours, null);
  assert.equal(effectiveLimitHours(guidanceFor(3)), 1);
  assert.equal(effectiveLimitHours(guidanceFor(8), 2), 2);
  assert.throws(() => effectiveLimitHours(guidanceFor(8), 30));
  assert.throws(() => effectiveLimitHours(guidanceFor(8)));
  assert.throws(() => guidanceFor(18));
  assert.throws(() => guidanceFor(-1));
});

test("حالة اليوم", () => {
  assert.deepEqual(dailyStatus(30, 1), { usedMin: 30, limitMin: 60, remainingMin: 30, overMin: 0, over: false, pct: 50 });
  assert.equal(dailyStatus(75, 1).over, true);
  assert.equal(dailyStatus(75, 1).overMin, 15);
  assert.equal(dailyStatus(61, 1).pct, 100);
  assert.equal(dailyStatus(20, 0).over, true);
  assert.equal(dailyStatus(0, 0).pct, 0);
  assert.throws(() => dailyStatus(-5, 1));
  assert.throws(() => dailyStatus(2000, 1));
});

test("ملخص الأسبوع", () => {
  const log = [60, 90, 45, null, 60, 120, 30];
  const s = weekSummary(log, 1);
  assert.equal(s.overDays, 2); // 90 و120 تجاوز، وnull لا يُحسب
  assert.equal(s.totalMin, 405);
  assert.equal(s.avgMin, 68); // 405/6 = 67.5 → 68
  assert.equal(s.perDay[3], null);
  assert.equal(s.perDay[5].over, true);
  assert.throws(() => weekSummary([60, 60], 1));
  assert.throws(() => weekSummary("week", 1));
});

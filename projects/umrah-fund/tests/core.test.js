import test from "node:test";
import assert from "node:assert/strict";
import { plan, monthsUntil, suggestSeason, SEASONS, parseISODate } from "../core.js";

test("المواسم الثلاثة بأسعارها المنشورة", () => {
  assert.equal(SEASONS.length, 3);
  assert.equal(SEASONS[2].low, 59950);
  assert.equal(SEASONS[2].typical, 84350);
});

test("شهور حتى الهدف بالتقويم", () => {
  assert.equal(monthsUntil("2027-02-15", "2026-12-15"), 2);
  assert.equal(monthsUntil("2027-12-15", "2026-12-15"), 12);
  assert.equal(monthsUntil("2027-01-05", "2026-12-15"), 1);
  assert.throws(() => monthsUntil("2026-12-15", "2026-12-15"));
  assert.throws(() => monthsUntil("bad", "2026-12-15"));
  assert.throws(() => parseISODate("2026-02-30"));
});

test("الخطة تحسب المطلوب شهريًا والتوقع", () => {
  const r = plan({ targetAmount: 60000, targetDate: "2027-12-15", currentSavings: 12000, monthlyContribution: 4000, refDate: "2026-12-15" });
  assert.equal(r.months, 12);
  assert.equal(r.remaining, 48000);
  assert.equal(r.requiredMonthly, 4000);
  assert.equal(r.projected, 60000);
  assert.equal(r.onTrack, true);
  assert.equal(r.gap, 0);
});

test("إيقاع أبطأ يعطي فجوة وزيادة مطلوبة", () => {
  const r = plan({ targetAmount: 60000, targetDate: "2027-12-15", currentSavings: 12000, monthlyContribution: 3000, refDate: "2026-12-15" });
  assert.equal(r.onTrack, false);
  assert.equal(r.gap, 12000);
  assert.equal(r.extraNeeded, 1000);
});

test("مدخر أعلى من الهدف = تقدم 100%", () => {
  const r = plan({ targetAmount: 50000, targetDate: "2027-06-15", currentSavings: 60000, monthlyContribution: 0, refDate: "2026-12-15" });
  assert.equal(r.progress, 100);
  assert.equal(r.onTrack, true);
  assert.equal(r.remaining, 0);
});

test("التحقق يرفض الشاذ", () => {
  assert.throws(() => plan({ targetAmount: 0, targetDate: "2027-12-15", currentSavings: 0, monthlyContribution: 100, refDate: "2026-12-15" }));
  assert.throws(() => plan({ targetAmount: -5, targetDate: "2027-12-15", currentSavings: 0, monthlyContribution: 100, refDate: "2026-12-15" }));
  assert.throws(() => plan({ targetAmount: 50000, targetDate: "bad", currentSavings: 0, monthlyContribution: 100, refDate: "2026-12-15" }));
});

test("اقتراح الموسم بحسب المتوقع", () => {
  assert.equal(suggestSeason(36000), null);
  assert.equal(suggestSeason(50000).id, "shaban");
  assert.equal(suggestSeason(90000).id, "ramadan");
});

test("الحساب حتمي", () => {
  const a = plan({ targetAmount: 60000, targetDate: "2027-12-15", currentSavings: 12000, monthlyContribution: 4000, refDate: "2026-12-15" });
  const b = plan({ targetAmount: 60000, targetDate: "2027-12-15", currentSavings: 12000, monthlyContribution: 4000, refDate: "2026-12-15" });
  assert.deepEqual(a, b);
});

test("الأرقام العربية تُقبل", () => {
  const r = plan({ targetAmount: "٦٠٠٠٠", targetDate: "2027-12-15", currentSavings: "١٢٠٠٠", monthlyContribution: "٤٠٠٠", refDate: "2026-12-15" });
  assert.equal(r.onTrack, true);
});

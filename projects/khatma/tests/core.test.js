import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_PAGES, planByDate, planByRate, progress, addDays, daysBetween } from "../core.js";

test("604 صفحة هي الافتراضي", () => {
  assert.equal(DEFAULT_PAGES, 604);
});

test("خطة بتاريخ: 604 صفحة في 30 يومًا ≈ 21 صفحة/يوم", () => {
  const r = planByDate({ startPage: 1, endDate: "2027-01-23", today: "2026-12-24" });
  assert.equal(r.remaining, 604);
  assert.equal(r.days, 30);
  assert.equal(r.perDay, 21);
  assert.equal(r.ajza, 30.2);
});

test("من صفحة 341 تبقى 264 صفحة", () => {
  const r = planByDate({ startPage: 341, endDate: "2027-01-22", today: "2026-12-24" });
  assert.equal(r.remaining, 264);
  assert.equal(r.days, 29);
});

test("خطة بمعدل: 5 صفحات يوميًا = 121 يومًا", () => {
  const r = planByRate({ startPage: 1, perDay: 5, today: "2026-12-24" });
  assert.equal(r.days, 121);
  assert.equal(r.finish, addDays("2026-12-24", 120));
  assert.equal(r.lastDayPages, 4);
});

test("معدل صفحة يوميًا = 604 يومًا", () => {
  const r = planByRate({ startPage: 1, perDay: 1, today: "2026-12-24" });
  assert.equal(r.days, 604);
  assert.equal(r.lastDayPages, 1);
});

test("التقدم: 5 صفحات/يوم منذ 10 أيام = متوقع صفحة 51، المتبقي 554", () => {
  const r = progress({ startPage: 1, perDay: 5, startDate: "2026-12-14", today: "2026-12-24" });
  assert.equal(r.elapsed, 10);
  assert.equal(r.expectedPage, 51);
  assert.equal(r.remaining, 554);
  assert.equal(r.finished, false);
});

test("يوم البدء نفسه: لم تقرأ شيئًا بعد", () => {
  const r = progress({ startPage: 1, perDay: 5, startDate: "2026-12-24", today: "2026-12-24" });
  assert.equal(r.expectedPage, 1);
  assert.equal(r.elapsed, 0);
});

test("الانتهاء المكتمل يُكتشف بعد مرور أيام كافية", () => {
  const r = progress({ startPage: 1, perDay: 604, startDate: "2026-12-23", today: "2026-12-24" });
  assert.equal(r.finished, true);
  assert.equal(r.expectedPage, 604);
});

test("قيم غير صالحة ترفض", () => {
  assert.throws(() => planByDate({ startPage: 0, endDate: "2027-01-23", today: "2026-12-24" }), RangeError);
  assert.throws(() => planByDate({ startPage: 1, endDate: "2026-12-20", today: "2026-12-24" }), RangeError);
  assert.throws(() => planByRate({ startPage: 1, perDay: 0, today: "2026-12-24" }), RangeError);
  assert.throws(() => progress({ startPage: 1, perDay: 5, startDate: "2026-12-25", today: "2026-12-24" }), RangeError);
  assert.throws(() => planByDate({ startPage: 700, endDate: "2027-01-23", today: "2026-12-24" }), RangeError);
});

test("التواريخ عبر حدود الشهر", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(daysBetween("2026-12-24", "2027-03-14"), 80);
});

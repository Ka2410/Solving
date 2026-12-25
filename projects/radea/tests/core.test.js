import assert from "node:assert/strict";
import { test } from "node:test";
import {
  validateEntry, summarizeDay, expectedWetDiapers, minutesSinceLastFeed, toCSV, isValidISO, dayKey,
} from "../core.js";

const feed = (at, over = {}) => ({ type: "feed", at, method: "breast", minutes: 10, ...over });

test("قبول إدخالات صالحة لكل الأنواع", () => {
  assert.deepEqual(validateEntry(feed("2026-12-25T03:10")).type, "feed");
  assert.deepEqual(validateEntry({ type: "diaper", at: "2026-12-25T03:10", kind: "wet" }).kind, "wet");
  assert.deepEqual(validateEntry({ type: "sleep", at: "2026-12-25T03:10", minutes: 90 }).minutes, 90);
});

test("رفض أنواع وطرق وأوقات غير صالحة", () => {
  assert.throws(() => validateEntry({ type: "play", at: "2026-12-25T03:10" }), RangeError);
  assert.throws(() => validateEntry({ type: "feed", at: "2026-12-25T03:10", method: "spoon", minutes: 5 }), RangeError);
  assert.throws(() => validateEntry({ type: "feed", at: "25/12/2026", method: "breast", minutes: 5 }), RangeError);
  assert.throws(() => validateEntry({ type: "sleep", at: "2026-12-25T03:10", minutes: 2000 }), RangeError);
  assert.throws(() => validateEntry({ type: "feed", at: "2026-12-25T03:10", method: "bottle", ml: 900 }), RangeError);
});

test("ملخص اليوم يفرّق المبلل عن المتسخ و«كلاهما» يعدّهما معًا", () => {
  const s = summarizeDay([
    { type: "diaper", at: "2026-12-25T08:00", kind: "wet" },
    { type: "diaper", at: "2026-12-25T11:00", kind: "both" },
    { type: "diaper", at: "2026-12-25T14:00", kind: "dirty" },
    feed("2026-12-25T08:30", { minutes: 12 }),
    { type: "feed", at: "2026-12-25T11:30", method: "bottle", ml: 60 },
    { type: "sleep", at: "2026-12-25T12:00", minutes: 95 },
    { type: "diaper", at: "2026-12-26T01:00", kind: "wet" },
  ], "2026-12-25");
  assert.equal(s.wet, 2);
  assert.equal(s.dirty, 2);
  assert.equal(s.feeds, 2);
  assert.equal(s.breast, 1);
  assert.equal(s.totalMl, 60);
  assert.equal(s.feedMinutes, 12);
  assert.equal(s.sleepMinutes, 95);
  assert.equal(s.longestSleep, 95);
});

test("الحفاضات المبللة المتوقعة تتبع العمر بالأيام حتى 6", () => {
  assert.equal(expectedWetDiapers("2026-12-20T00:00", "2026-12-20"), 1);
  assert.equal(expectedWetDiapers("2026-12-20T00:00", "2026-12-23"), 4);
  assert.equal(expectedWetDiapers("2026-12-20T00:00", "2026-12-26"), 6);
  assert.equal(expectedWetDiapers("2026-12-20T00:00", "2027-01-05"), 6);
  assert.throws(() => expectedWetDiapers("2026-12-20T00:00", "2026-12-19"), RangeError);
});

test("المدة منذ آخر رضعة تُحسب بالدقائق وتتجاهل الرضعات القادمة", () => {
  const entries = [feed("2026-12-25T02:00"), feed("2026-12-25T04:30"), feed("2026-12-25T23:00")];
  assert.equal(minutesSinceLastFeed(entries, "2026-12-25T05:00"), 30);
  assert.equal(minutesSinceLastFeed(entries, "2026-12-25T01:00"), null);
  assert.equal(minutesSinceLastFeed(entries, "2026-12-25T04:40"), 10);
});

test("CSV يهرّب الفواصل وعلامات التنصيص", () => {
  const csv = toCSV([
    feed("2026-12-25T03:10", { minutes: 15, note: 'لاحظة, "مهم"' }),
    { type: "diaper", at: "2026-12-25T05:10", kind: "both" },
  ]);
  const lines = csv.split("\n");
  assert.equal(lines.length, 3);
  assert.match(lines[0], /^type,at,/);
  assert.ok(lines[1].includes('"لاحظة, ""مهم"""'));
  assert.ok(lines[2].includes("diaper,2026-12-25T05:10,both,,"));
});

test("سجل فارغ يعطي ملخصًا صفريًا بلا أخطاء", () => {
  const s = summarizeDay([], "2026-12-25");
  assert.equal(s.feeds, 0);
  assert.equal(s.wet, 0);
  assert.equal(s.longestSleep, 0);
  assert.ok(isValidISO("2026-12-25T03:10"));
  assert.equal(isValidISO("يوم جميل"), false);
  assert.equal(dayKey("2026-12-25T03:10"), "2026-12-25");
});

test("validateEntry لا يعدّل الإدخال الأصلي", () => {
  const original = { type: "diaper", at: "2026-12-25T03:10", kind: "wet" };
  const copy = validateEntry(original);
  copy.kind = "dirty";
  assert.equal(original.kind, "wet");
});

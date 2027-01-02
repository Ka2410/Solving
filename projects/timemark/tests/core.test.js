import test from "node:test";
import assert from "node:assert/strict";
import { parseTimestamp, describe, isoWeek } from "../core.js";

test("طابع صفري يعطي بداية عصر Unix", () => {
  const r = describe("0", "0");
  assert.equal(r.isoUtc, "1970-01-01T00:00:00.000Z");
  assert.equal(r.epochSec, 0);
});

test("التمييز بين الثواني والملي ثانية", () => {
  const fromSec = parseTimestamp("1700000000");
  const fromMs = parseTimestamp("1700000000000");
  assert.equal(fromSec.getTime(), fromMs.getTime());
  assert.equal(fromSec.toISOString(), "2023-11-14T22:13:20.000Z");
});

test("تحليل تاريخ ISO 8601", () => {
  const r = describe("2026-12-17T10:00:00Z", "2026-12-17T10:00:00Z");
  assert.equal(r.weekday, "الخميس");
  assert.equal(r.week, 51);
});

test("رقم أسبوع ISO: 2026-01-01 أسبوع 1 و2027-01-01 أسبوع 53 من 2026", () => {
  assert.equal(isoWeek(parseTimestamp("2026-01-01")), 1);
  assert.equal(isoWeek(parseTimestamp("2027-01-01")), 53);
});

test("الوقت النسبي: مفرد ومثنى وجمع", () => {
  const now = "2026-12-17T10:00:00Z";
  assert.equal(describe("2026-12-17T09:55:00Z", now).relative, "منذ 5 دقائق");
  assert.equal(describe("2026-12-17T10:05:00Z", now).relative, "بعد 5 دقائق");
  assert.equal(describe("2026-12-17T09:00:00Z", now).relative, "منذ ساعة");
  assert.equal(describe("2026-12-17T08:00:00Z", now).relative, "منذ ساعتين");
  assert.equal(describe("2026-12-11T10:00:00Z", now).relative, "منذ 6 أيام");
});

test("الأرقام العربية تُقبل كطابع ثوانٍ", () => {
  assert.equal(parseTimestamp("١٧٠٠٠٠٠٠٠٠").getTime(), 1700000000000);
});

test("مدخلات ركيكة ترفض", () => {
  assert.throws(() => describe(""), /أدخل/);
  assert.throws(() => describe("hello"), /تعذر تحليل/);
});

test("rejects rolled dates and ambiguous local timestamps", () => {
  for (const s of ["2026-02-30", "2026-01-01T24:00Z", "01/02/2026", "2026-01-01T10:00"]) assert.throws(() => parseTimestamp(s));
  assert.equal(parseTimestamp("2026-01-01T10:00+02:00").toISOString(), "2026-01-01T08:00:00.000Z");
});

test("ISO weeks preserve years below 100", () => {
  assert.equal(isoWeek(parseTimestamp("0099-01-01")), 1);
});

test("equal and sub-second timestamps do not report zero seconds in the future", () => {
  assert.equal(describe("2026-01-01T00:00:00Z", "2026-01-01T00:00:00Z").relative, "الآن");
  assert.equal(describe("2026-01-01T00:00:00.100Z", "2026-01-01T00:00:00Z").relative, "الآن");
});

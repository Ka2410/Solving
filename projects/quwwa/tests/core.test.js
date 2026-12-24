import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_RATE, impliedRate, requiredFuture, backInTime, depreciationTable, impliedBetween } from "../core.js";

test("المعدل الافتراضي 12.3% (CAPMAS ديسمبر 2025)", () => {
  assert.equal(DEFAULT_RATE, 0.123);
});

test("المعدل الضمني: 10 ← 25 جنيه في 5 سنوات ≈ 20.11%", () => {
  const r = impliedRate(10, 25, 5);
  assert.ok(Math.abs(r - 0.2011) < 0.0005);
});

test("سنة واحدة: المعدل الضمني مجرد النسبة", () => {
  assert.equal(impliedRate(100, 112.3, 1), 0.123);
});

test("المطلوب غدًا: 100 جنيه بمعدل 12.3% لثلاث سنوات = 141.62", () => {
  assert.equal(requiredFuture(100, 0.123, 3), 141.62);
});

test("ماضي المبلغ: 100 جنيه اليوم بقوة شراء 3 سنوات خلف = 70.61", () => {
  assert.equal(backInTime(100, 0.123, 3), 70.61);
  assert.equal(backInTime(100, 0.123, 0), 100);
});

test("جدول التآكل يبدأ من صفر خسارة ويتصاعد", () => {
  const rows = depreciationTable(100, 0.123, 3);
  assert.equal(rows.length, 4);
  assert.equal(rows[0].lostPct, 0);
  assert.ok(rows[3].lostPct > 25);
});

test("معدل ضمني بين سنتين", () => {
  const r = impliedBetween(100, 123.4, 2023, 2024);
  assert.equal(r.years, 1);
  assert.ok(Math.abs(r.rate - 0.234) < 0.0005);
});

test("قيم غير صالحة ترفض", () => {
  assert.throws(() => impliedRate(0, 25, 5), RangeError);
  assert.throws(() => impliedRate(10, 25, 0), RangeError);
  assert.throws(() => requiredFuture(100, 2.5, 3), RangeError);
  assert.throws(() => backInTime(-5, 0.1, 3), RangeError);
  assert.throws(() => depreciationTable(100, 0.123, 0), RangeError);
  assert.throws(() => impliedBetween(10, 25, 2020, 2020), RangeError);
});

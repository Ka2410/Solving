import test from "node:test";
import assert from "node:assert/strict";
import { TIRE_AGE_GUIDANCE, parseDot, manufactureDate, ageVerdict } from "../core.js";

test("الحدود الموثقة: 5 / 6 / 10 سنوات", () => {
  assert.deepEqual(TIRE_AGE_GUIDANCE, { cautionYears: 5, replaceYears: 6, absoluteYears: 10 });
});

test("فك رمز DOT صحيح مع بادئة", () => {
  const p = parseDot("DOT B3CD ABC 3523");
  assert.equal(p.valid, true);
  assert.equal(p.week, 35);
  assert.equal(p.year, 2023);
});

test("رفض الأسبوع خارج النطاق والرموز القصيرة", () => {
  assert.equal(parseDot("5423").valid, false);
  assert.equal(parseDot("0099").valid, false);
  assert.equal(parseDot("123").valid, false);
  assert.equal(parseDot("كلمة").valid, false);
  assert.equal(parseDot("").valid, false);
});

test("تاريخ التصنيع يقارب بداية الأسبوع", () => {
  const d = manufactureDate({ valid: true, week: 1, year: 2024 });
  assert.equal(d.toISOString().slice(0, 10), "2024-01-01");
});

test("الحكم: جديد وسليم قبل 5 سنوات", () => {
  const v = ageVerdict("3523", new Date("2026-08-01"));
  assert.equal(v.level, "ok");
  assert.equal(v.yearsDisplay, 2);
});

test("الحكم: حذر بين 5 و6 سنوات", () => {
  const v = ageVerdict("2420", new Date("2026-01-01"));
  assert.equal(v.level, "warn");
  assert.ok(v.years >= 5 && v.years < 6);
});

test("الحكم: استبدال بعد 6 سنوات وخطر بعد 10", () => {
  const six = ageVerdict("3518", new Date("2025-01-01"));
  const ten = ageVerdict("0110", new Date("2026-06-01"));
  assert.equal(six.level, "danger");
  assert.equal(ten.level, "danger");
});

test("الأرقام العربية تُقبل", () => {
  const p = parseDot("٣٥٢٣");
  assert.equal(p.valid, true);
  assert.equal(p.week, 35);
});

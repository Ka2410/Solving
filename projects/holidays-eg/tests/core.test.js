import test from "node:test";
import assert from "node:assert/strict";
import { EGYPT_HOLIDAYS_2027, countdown, nextHoliday, weekdayOf, holidaysUntil, AR_DAYS } from "../core.js";

test("خريطة 2027 تضم 12 مناسبة مؤرخة", () => {
  assert.equal(EGYPT_HOLIDAYS_2027.length, 12);
  assert.equal(EGYPT_HOLIDAYS_2027[0].date, "2027-01-07");
});

test("العد التنازلي من 18 ديسمبر 2026: عيد الميلاد أولًا بعد 20 يومًا", () => {
  const c = countdown(EGYPT_HOLIDAYS_2027, "2026-12-18");
  assert.equal(c[0].id, "xmas");
  assert.equal(c[0].daysLeft, 20);
  assert.equal(c[c.length - 1].id, "october");
});

test("عطلة يومها تُحسب ضمن القادمة", () => {
  const next = nextHoliday(EGYPT_HOLIDAYS_2027, "2027-01-07");
  assert.equal(next.id, "xmas");
  assert.equal(next.daysLeft, 0);
});

test("أيام الأسبوع الموثقة من المصادر", () => {
  assert.equal(weekdayOf("2027-01-07"), "الخميس");
  assert.equal(weekdayOf("2027-05-03"), "الإثنين");
  assert.equal(weekdayOf("2027-05-15"), "السبت");
  assert.equal(weekdayOf("2027-05-16"), "الأحد");
  assert.equal(weekdayOf("2027-06-06"), "الأحد");
});

test("العابرة تُعلَّم passed", () => {
  const c = countdown(EGYPT_HOLIDAYS_2027, "2027-05-10");
  const xmas = c.find((h) => h.id === "xmas");
  const adha = c.find((h) => h.id === "adha");
  assert.equal(xmas.passed, true);
  assert.equal(adha.passed, false);
});

test("holidaysUntil تعد ما بين اليوم وتاريخ ما", () => {
  assert.equal(holidaysUntil(EGYPT_HOLIDAYS_2027, "2027-05-16", "2027-05-10"), 5);
  assert.equal(holidaysUntil(EGYPT_HOLIDAYS_2027, "2027-01-01", "2026-12-18"), 0);
});

test("أسماء أيام الأسبوع مرتبة من الأحد", () => {
  assert.equal(AR_DAYS[0], "الأحد");
  assert.equal(AR_DAYS[5], "الجمعة");
});

test("التواريخ الرديئة ترفض", () => {
  assert.throws(() => countdown(EGYPT_HOLIDAYS_2027, "١٨ ديسمبر"), /تاريخ/);
  assert.throws(() => countdown(EGYPT_HOLIDAYS_2027, "2027-02-30"), /تاريخ/);
  assert.throws(() => weekdayOf("2027/05/03"), /تاريخ/);
});
import test from "node:test";
import assert from "node:assert/strict";
import { parseISODate, toUnits, normalizeFill, computeStats, formatEGP } from "../core.js";

test("تحليل التواريخ والقيم يرفض غير الصالح", () => {
  assert.equal(parseISODate("2026-12-14").toISOString().slice(0, 10), "2026-12-14");
  assert.throws(() => parseISODate("2026-02-30"));
  assert.throws(() => parseISODate("x"));
  assert.equal(toUnits("22.50", 100, "سعر", 1000), 2250);
  assert.equal(toUnits("١٢٫٥", 1000, "لترات", 500), 12500);
  assert.throws(() => toUnits("-1", 100, "سعر", 1000));
  assert.throws(() => toUnits("abc", 100, "سعر", 1000));
  assert.throws(() => normalizeFill({ date: "2026-12-01", odometerKm: 100, liters: 0, pricePerLiter: 22, fullTank: true }));
});

test("حساب خزان-إلى-خزان مع تعبئة جزئية بينهما", () => {
  const r = computeStats([
    { date: "2026-12-01", odometerKm: 10000, liters: 40, pricePerLiter: 22.5, fullTank: true },
    { date: "2026-12-05", odometerKm: 10500, liters: 10, pricePerLiter: 22.5, fullTank: false },
    { date: "2026-12-10", odometerKm: 11000, liters: 30, pricePerLiter: 22.5, fullTank: true },
  ]);
  assert.equal(r.segments.length, 1);
  const seg = r.segments[0];
  assert.equal(seg.km, 1000);
  assert.equal(seg.liters, 40);
  assert.equal(seg.kmL, 25);
  assert.equal(seg.l100, 4);
  assert.equal(seg.costPia, 90000);   // 40 لتر × 22.50 ج = 900 جنيه
  assert.equal(seg.piaPerKm, 90);     // 900 ج ÷ 1000 كم = 0.9 ج/كم = 90 قرشًا
  assert.equal(r.avgKmL, 25);
  assert.equal(r.totalKm, 1000);
  assert.equal(r.monthly[0].month, "2026-12");
  assert.equal(r.monthly[0].liters, 80);
});

test("عدة فترات: أفضل وأسوأ استهلاك", () => {
  const r = computeStats([
    { date: "2026-11-01", odometerKm: 0, liters: 40, pricePerLiter: 20, fullTank: true },
    { date: "2026-11-10", odometerKm: 800, liters: 40, pricePerLiter: 20, fullTank: true },
    { date: "2026-11-20", odometerKm: 1600, liters: 20, pricePerLiter: 20, fullTank: true },
  ]);
  assert.equal(r.segments.length, 2);
  assert.equal(r.segments[0].kmL, 20);
  assert.equal(r.segments[1].kmL, 40);
  assert.equal(r.bestKmL, 40);
  assert.equal(r.worstKmL, 20);
  assert.equal(r.piaPerKm, 75); // الفترات المكتملة: 1200 ج ÷ 1600 كم = 75 قرشًا (التعبئة الأخيرة المفتوحة لا تدخل)
});

test("يرفض السجلات غير المنطقية", () => {
  assert.throws(() => computeStats([]));
  assert.throws(() => computeStats("x"));
  assert.throws(() => computeStats([{ date: "2026-12-01", odometerKm: 100, liters: 30, pricePerLiter: 22, fullTank: false }]));
  assert.throws(() => computeStats([
    { date: "2026-12-01", odometerKm: 1000, liters: 30, pricePerLiter: 22, fullTank: true },
    { date: "2026-12-05", odometerKm: 900, liters: 30, pricePerLiter: 22, fullTank: true },
  ]));
  assert.throws(() => computeStats([
    { date: "2026-12-01", odometerKm: 1000, liters: 30, pricePerLiter: 22, fullTank: true },
    { date: "2026-12-05", odometerKm: 1000, liters: 30, pricePerLiter: 22, fullTank: true },
  ]));
  assert.throws(() => computeStats([
    { date: "2026-12-01", odometerKm: 1000, liters: 30, pricePerLiter: 22, fullTank: true },
    { date: "2026-12-03", odometerKm: 1200, liters: 10, pricePerLiter: 22, fullTank: false },
  ]));
  assert.throws(() => formatEGP(Number.NaN));
});

// Intl قد يدرج مسافة غير فاصلة (U+00A0) بعد رمز العملة؛ نطبّعها قبل المقارنة
test("تنسيق الجنيه يعمل بدقة القروش", () => {
  const fmt = (pia) => formatEGP(pia, "en-EG").replace(/\u00A0/g, " ");
  assert.equal(fmt(225000), "EGP 2,250.00");
  assert.equal(fmt(900000), "EGP 9,000.00");
});

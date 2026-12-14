import test from "node:test";
import assert from "node:assert/strict";
import { monthlyEquivalent, nextRenewal, summarize, formatEGP } from "../core.js";

// المبلغ يُدخل بالجنيه (مثل الواجهة) ويُحوَّل داخليًا إلى قروش
test("المكافئ الشهري للدورتين", () => {
  assert.equal(monthlyEquivalent({ name: "ب", amount: 30, cycle: "monthly", renewalDate: "2026-12-20" }).monthlyPia, 3000);
  assert.equal(monthlyEquivalent({ name: "أ", amount: 48, cycle: "annual", renewalDate: "2027-01-15" }).monthlyPia, 400);
});

test("يرفض الاشتراكات غير الصالحة", () => {
  assert.throws(() => monthlyEquivalent({ name: "", amount: 30, cycle: "monthly", renewalDate: "2026-12-20" }));
  assert.throws(() => monthlyEquivalent({ name: "ب", amount: 0, cycle: "monthly", renewalDate: "2026-12-20" }));
  assert.throws(() => monthlyEquivalent({ name: "ب", amount: -5, cycle: "monthly", renewalDate: "2026-12-20" }));
  assert.throws(() => monthlyEquivalent({ name: "ب", amount: 30, cycle: "weekly", renewalDate: "2026-12-20" }));
  assert.throws(() => monthlyEquivalent({ name: "ب", amount: 30, cycle: "monthly", renewalDate: "2026-02-30" }));
  assert.throws(() => monthlyEquivalent({ name: "ب", amount: 30, cycle: "monthly", renewalDate: "" }));
});

test("التجديد القادم: قريب في نفس الشهر", () => {
  assert.equal(nextRenewal("2026-12-14", "2026-12-15"), "2026-12-15");
});

test("التجديد القادم: اليوم نفسه عدّه متجددًا", () => {
  assert.equal(nextRenewal("2026-12-14", "2026-12-14"), "2026-12-14");
});

test("التجديد القادم: نفس رقم اليوم هذا الشهر مضى → الشهر القادم", () => {
  assert.equal(nextRenewal("2026-12-14", "2026-11-10"), "2027-01-10");
});

test("نهاية الشهر: 31 يُثبَّت على آخر يوم في الشهر القصير", () => {
  assert.equal(nextRenewal("2026-12-14", "2026-01-31"), "2026-12-31");
  assert.equal(nextRenewal("2026-01-31", "2026-01-31"), "2026-01-31"); // اليوم نفسه يُعد تجديدًا
  assert.equal(nextRenewal("2026-02-01", "2026-01-31"), "2026-02-28");
  assert.equal(nextRenewal("2026-02-01", "2026-01-30"), "2026-02-28");
});

test("السنة الكبيسة 2024: 29 فبراير صحيح", () => {
  assert.equal(nextRenewal("2024-02-01", "2026-01-31"), "2024-02-29");
});

test("التجديد السنوي: نفس اليوم/الشهر إن لم يكن قد مضى، وإلا السنة القادمة", () => {
  assert.equal(nextRenewal("2026-12-14", "2026-12-15", "annual"), "2026-12-15");
  assert.equal(nextRenewal("2026-12-14", "2026-12-14", "annual"), "2026-12-14");
  assert.equal(nextRenewal("2026-12-20", "2026-12-15", "annual"), "2027-12-15");
  assert.equal(nextRenewal("2024-03-01", "2020-02-29", "annual"), "2025-02-28"); // عبر سنة غير كبيسة
});

test("التسلسل الزمني سليم عبر حدود الشهر", () => {
  const a = nextRenewal("2026-11-20", "2026-10-25");
  assert.equal(a, "2026-11-25");
  const b = nextRenewal("2026-11-26", "2026-10-25");
  assert.equal(b, "2026-12-25");
  const c = nextRenewal("2026-12-26", "2026-10-25");
  assert.equal(c, "2027-01-25");
});

test("الملخص: إجماليات وأقرب تجديد", () => {
  const r = summarize({
    today: "2026-12-14",
    subs: [
      { name: "مشاهدة", amount: 30, cycle: "monthly", renewalDate: "2026-12-20" },
      { name: "تخزين", amount: 48, cycle: "annual", renewalDate: "2027-01-10" },
      { name: "موسيقى", amount: 5, cycle: "monthly", renewalDate: "2026-12-14", trial: true },
    ],
  });
  assert.equal(r.totalMonthlyPia, 3900);
  assert.equal(r.totalAnnualPia, 46800);
  assert.equal(r.activeCount, 2);
  assert.equal(r.trialCount, 1);
  assert.equal(r.sorted[0].name, "موسيقى");
  assert.equal(r.sorted[0].daysUntilRenewal, 0);
  assert.equal(r.upcoming.length, 3);
  assert.equal(r.upcoming.every((s) => s.daysUntilRenewal <= 60), true);
  assert.throws(() => summarize({ today: "2026-12-14", subs: [] }));
  assert.throws(() => summarize({ today: "2026-12-14", subs: "x" }));
});

// Intl قد يدرج مسافة غير فاصلة (U+00A0) بعد رمز العملة؛ نطبّعها قبل المقارنة
test("تنسيق الجنيه", () => {
  const fmt = (pia) => formatEGP(pia, "en-EG").replace(/\u00A0/g, " ");
  assert.equal(fmt(3900), "EGP 39.00");
  assert.equal(fmt(46800), "EGP 468.00");
});

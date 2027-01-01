import test from "node:test";
import assert from "node:assert/strict";
import { gregorianToHijri, hijriToGregorian, ageBetween, extractDates, toLatinDigits, isValidIsoDate, HIJRI_MONTHS } from "../core.js";

test("تحويل ميلادي → هجري على تقويم أم القرى", () => {
  assert.deepEqual(gregorianToHijri("2026-12-16"), { hy: 1448, hm: 7, hd: 7, monthName: "رجب" });
  assert.deepEqual(gregorianToHijri("2026-05-27"), { hy: 1447, hm: 12, hd: 10, monthName: "ذو الحجة" });
});

test("تحويل هجري → ميلادي يعيد نفس اليوم", () => {
  assert.equal(hijriToGregorian(1448, 7, 7).iso, "2026-12-16");
  assert.equal(hijriToGregorian(1447, 12, 10).iso, "2026-05-27");
  assert.equal(hijriToGregorian("١٤٤٨", "٧", "٧").iso, "2026-12-16", "يقبل الأرقام العربية");
});

test("جولة ذهاب وعودة على عينة موزعة 1970–2040 بلا فشل", () => {
  const samples = [];
  for (let y = 1970; y <= 2040; y += 3) for (let m = 1; m <= 12; m += 3) samples.push(`${y}-${String(m).padStart(2, "0")}-15`);
  assert.ok(samples.length >= 80);
  for (const iso of samples) {
    const h = gregorianToHijri(iso);
    const back = hijriToGregorian(h.hy, h.hm, h.hd);
    assert.equal(back.iso, iso, `فشل الذهاب والعودة في ${iso}`);
  }
});

test("يوم 30 في شهر من 29 يومًا يُرفض برسالة واضحة", () => {
  assert.throws(() => hijriToGregorian(1448, 9, 30), /لا يوجد يوم بهذا الرقم/);
});

test("خارج النطاق المدعوم يُرفض", () => {
  assert.throws(() => hijriToGregorian(1200, 1, 1), /السنة الهجريّة/);
  assert.throws(() => gregorianToHijri("1899-01-01"));
});

test("العمر بالسنوات والأشهر والأيام", () => {
  assert.deepEqual(ageBetween("1995-05-10", "2026-12-16"), { years: 31, months: 7, days: 6 });
  assert.deepEqual(ageBetween("2024-02-29", "2025-02-28"), { years: 0, months: 11, days: 30 });
  assert.deepEqual(ageBetween("2000-01-01", "2000-01-01"), { years: 0, months: 0, days: 0 });
  assert.throws(() => ageBetween("2026-01-01", "2025-01-01"), /بعد تاريخ الميلاد/);
  assert.throws(() => ageBetween("التاريخ", "2026-01-01"));
});

test("استخراج التواريخ من نص عربي بأنماط مختلفة", () => {
  const r = extractDates("التسليم يوم 15/1/2027 والفاتورة بتاريخ 2026-03-05 واجتماع 5 مارس 2026 وسداد 2027-12-31");
  const isos = r.map((x) => x.iso).sort();
  assert.deepEqual(isos, ["2026-03-05", "2026-03-05", "2027-01-15", "2027-12-31"]);
  assert.ok(r.some((x) => x.kind === "اسم-شهر"));
  assert.ok(r.some((x) => x.kind === "iso"));
  assert.ok(r.some((x) => x.kind === "dmy"));
});

test("الاستخراج لا يقع داخل أرقام أطول، ويفهم سنة من رقمين", () => {
  const r = extractDates("معاد 3.4.26 و3/4/2026 وميلاد 1-2-1980 ورقم ٠٣٤٥");
  const raws = r.map((x) => x.raw);
  assert.deepEqual(raws.sort(), ["1-2-1980", "3.4.26", "3/4/2026"].sort());
  assert.deepEqual(r.find((x) => x.raw === "1-2-1980").iso, "1980-02-01");
});

test("تاريخ غير صالح لا يُستخرج", () => {
  assert.equal(extractDates("موعد 31/2/2026 خاطئ").length, 0);
  assert.equal(isValidIsoDate("2026-02-30"), false);
  assert.equal(isValidIsoDate("2026-02-28"), true);
});

test("الأرقام العربية الهندية تُحوَّل", () => {
  assert.equal(toLatinDigits("١٥٣"), "153");
  assert.equal(toLatinDigits("۱۲۳"), "123");
});

test("أسماء الشهور الهجرية الاثنا عشر", () => {
  assert.equal(HIJRI_MONTHS.length, 12);
  assert.equal(HIJRI_MONTHS[8], "رمضان");
});

test("استعارة الأيام عبر شهر قصير لا تنتج أيامًا سالبة", () => {
  assert.deepEqual(ageBetween("2025-01-31", "2025-03-01"), { years: 0, months: 0, days: 29 });
});
test("لا يستخرج بادئة تاريخ من رقم أطول", () => {
  assert.equal(extractDates("2026-01-150").length, 0);
});

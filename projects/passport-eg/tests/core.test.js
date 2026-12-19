import test from "node:test";
import assert from "node:assert/strict";
import { EGYPT_PASSPORT_2026, costFor, expiryInfo, sixMonthCheck, renewalDeadline, daysBetween } from "../core.js";

test("الرسوم الموثقة 2026", () => {
  assert.deepEqual(EGYPT_PASSPORT_2026.fees, { normal: 1110, urgent: 1300, instant: 1600, childNormal: 750 });
  assert.equal(EGYPT_PASSPORT_2026.checkedOn, "2026-12-04");
});

test("الحساب لكل خدمة وللأطفال", () => {
  assert.equal(costFor("normal").fee, 1110);
  assert.equal(costFor("urgent").fee, 1300);
  assert.equal(costFor("instant").fee, 1600);
  assert.equal(costFor("normal", true).fee, 750);
  assert.throws(() => costFor("express"), /نوع الخدمة/);
});

test("فروق الأيام: 90 يومًا بين ديسمبر ومارس", () => {
  assert.equal(daysBetween("2026-12-18", "2027-03-18"), 90);
});

test("متابعة الصلاحية: متبقٍ بالأيام والشهور", () => {
  const info = expiryInfo("2027-09-01", "2026-12-18");
  assert.equal(info.daysLeft, 257);
  assert.equal(info.monthsLeft, 8);
  assert.equal(info.expired, false);
});

test("الانتهاء الماضي يُعلَّم منتهيًا", () => {
  const info = expiryInfo("2026-01-01", "2026-12-18");
  assert.equal(info.expired, true);
  assert.ok(info.daysLeft < 0);
});

test("قاعدة الستة أشهر تقبل الجواز الصالح", () => {
  assert.equal(sixMonthCheck("2027-09-01", "2026-12-18").ok, true);
  assert.equal(sixMonthCheck("2027-09-01", "2026-12-18").validDaysAfterTravel, 257);
});

test("قاعدة الستة أشهر ترفض الجواز القريب من الانتهاء", () => {
  const c = sixMonthCheck("2027-05-01", "2026-12-18");
  assert.equal(c.ok, false);
  assert.equal(c.validDaysAfterTravel, 134);
});

test("آخر تاريخ سفر يُقبل به الجواز = الانتهاء ناقص 183 يومًا", () => {
  assert.equal(renewalDeadline("2027-09-01"), "2027-03-02");
});

test("التواريخ الرديئة ترفض", () => {
  assert.throws(() => expiryInfo("2027/09/01", "2026-12-18"), /تاريخ/);
  assert.throws(() => expiryInfo("2027-13-01", "2026-12-18"), /تاريخ/);
  assert.throws(() => expiryInfo("", "2026-12-18"), /تاريخ/);
  assert.throws(() => daysBetween("2026-02-30", "2026-12-18"), /تاريخ/);
});
import assert from "node:assert/strict";
import { test } from "node:test";
import { parseISO, addDays, daysBetween, planFromCourse, planFromPacks, refillFromDaily } from "../core.js";

test("إضافة أيام بتوقيت UTC", () => {
  assert.equal(addDays("2026-12-24", 6), "2026-12-30");
  assert.equal(addDays("2026-12-30", 2), "2027-01-01");
  assert.equal(addDays("2027-02-28", 1), "2027-03-01");
});

test("الفرق بين تاريخين", () => {
  assert.equal(daysBetween("2026-12-24", "2026-12-31"), 7);
  assert.equal(daysBetween("2026-12-31", "2026-12-24"), -7);
});

test("خطة كورس: 21 يومًا × 3 جرعات، علبة 20 → 4 علب", () => {
  const r = planFromCourse({ courseDays: 21, dosesPerDay: 3, packQty: 20, startDate: "2026-12-24" });
  assert.equal(r.totalTablets, 63);
  assert.equal(r.packsNeeded, 4);
  assert.equal(r.endDate, "2027-01-13");
  assert.equal(r.buyBy, "2027-01-11");
});

test("نقص المحجوز عند امتلاك علبتين فقط", () => {
  const r = planFromCourse({ courseDays: 21, dosesPerDay: 3, packQty: 20, startDate: "2026-12-24", packsHave: 2 });
  assert.equal(r.shortfallTablets, 23);
  assert.equal(r.shortfallDays, 8);
});

test("خطة العلب: علبتان × 20 قرصًا بجرعة 2/يوم = 20 يومًا", () => {
  const r = planFromPacks({ packs: 2, packQty: 20, dosesPerDay: 2, startDate: "2026-12-24" });
  assert.equal(r.totalTablets, 40);
  assert.equal(r.fullDays, 20);
  assert.equal(r.endDate, "2027-01-12");
  assert.equal(r.partialDay, false);
});

test("يوم جزئي في نهاية العلبة", () => {
  const r = planFromPacks({ packs: 1, packQty: 20, dosesPerDay: 3, startDate: "2026-12-24" });
  assert.equal(r.fullDays, 6);
  assert.equal(r.partialDay, true);
  assert.equal(r.endDate, "2026-12-29");
});

test("كمية أقل من يوم تُرفض برسالة", () => {
  const r = planFromPacks({ packs: 1, packQty: 2, dosesPerDay: 3, startDate: "2026-12-24" });
  assert.equal(r.endDate, null);
  assert.ok(r.note.includes("أقل من يوم"));
});

test("تجديد منتظم: علبة 30 بقرص يومي تشتري قبلها بيومين", () => {
  const r = refillFromDaily({ dailyUse: 1, packQty: 30, lastPurchaseDate: "2026-12-24" });
  assert.equal(r.runOut, "2027-01-22");
  assert.equal(r.buyBuffered, "2027-01-20");
});

test("قيم غير صالحة ترفض", () => {
  assert.throws(() => planFromCourse({ courseDays: 0, dosesPerDay: 3, packQty: 20, startDate: "2026-12-24" }), RangeError);
  assert.throws(() => planFromPacks({ packs: 1, packQty: 0, dosesPerDay: 2, startDate: "2026-12-24" }), RangeError);
  assert.throws(() => addDays("24-12-2026", 1), RangeError);
});

test("تاريخ خاطئ الشكل يرفض", () => {
  assert.throws(() => parseISO("2026/12/24"), RangeError);
  assert.throws(() => parseISO("2026-13-01"), RangeError);
});

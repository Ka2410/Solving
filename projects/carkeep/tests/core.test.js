import test from "node:test";
import assert from "node:assert/strict";
import { CATALOG, computeStatuses, addMonthsIso } from "../core.js";

const svc = (over = {}) => ({
  id: "oil",
  name: "زيت المحرك",
  lastKm: 45000,
  lastDate: "2026-08-01",
  everyKm: 10000,
  everyMonths: 6,
  ...over,
});

test("إضافة أشهر لتاريخ مع حماية نهاية الشهر", () => {
  assert.equal(addMonthsIso("2026-08-01", 6), "2027-02-01");
  assert.equal(addMonthsIso("2026-01-31", 1), "2026-02-28");
  assert.equal(addMonthsIso("2024-01-31", 1), "2024-02-29");
  assert.throws(() => addMonthsIso("شهر", 1));
});

test("فترة الكيلومتر والزمن معًا: الحالة بأسوأ الاثنين", () => {
  const r = computeStatuses({ odometer: 53000, today: "2026-12-16", services: [svc()] })[0];
  assert.equal(r.status, "ok");
  assert.equal(r.byKm.nextKm, 55000);
  assert.equal(r.byKm.kmLeft, 2000);
  assert.equal(r.byTime.nextDate, "2027-02-01");
  assert.equal(r.byTime.daysLeft, 47);
});

test("تجاوز الزمن مع بقاء الكيلومتر: متأخر", () => {
  const r = computeStatuses({ odometer: 53000, today: "2026-12-16", services: [svc({ lastDate: "2026-05-01" })] })[0];
  assert.equal(r.status, "overdue");
  assert.ok(r.byKm.kmLeft > 0);
});

test("الاقتراب من الكيلومتر: قارب الاستحقاق", () => {
  const r = computeStatuses({ odometer: 53000, today: "2026-12-16", services: [svc({ lastKm: 43500, lastDate: "2026-12-10" })] })[0];
  assert.equal(r.byKm.kmLeft, 500);
  assert.equal(r.status, "due-soon");
});

test("خدمة بزمن فقط (بطارية) تعمل بلا فترة كيلومتر", () => {
  const r = computeStatuses({ odometer: 53000, today: "2026-12-16", services: [svc({ id: "battery", everyKm: 0, everyMonths: 12, lastKm: 0, lastDate: "2025-12-01" })] })[0];
  assert.equal(r.byKm, null);
  assert.equal(r.byTime.daysLeft, -15);
  assert.equal(r.status, "overdue");
});

test("الكتالوج الافتراضي عشر خدمات بقيم منطقية", () => {
  assert.equal(CATALOG.length, 10);
  for (const s of CATALOG) {
    assert.ok(s.everyKm >= 0 && s.everyMonths >= 0);
    assert.ok(s.everyKm > 0 || s.everyMonths > 0);
  }
  const oil = CATALOG.find((s) => s.id === "oil");
  assert.equal(oil.everyKm, 10000);
});

test("مدخلات ركيكة ترفض", () => {
  assert.throws(() => computeStatuses({ odometer: -5, today: "2026-12-16", services: [svc()] }), /العداد/);
  assert.throws(() => computeStatuses({ odometer: 53000, today: "2026-13-99", services: [svc()] }), /YYYY-MM-DD/);
  assert.throws(() => computeStatuses({ odometer: 53000, today: "2026-12-16", services: [] }), /خدمة/);
  assert.throws(() => computeStatuses({ odometer: 53000, today: "2026-12-16", services: [svc({ lastKm: 60000 })] }), /أكبر من/);
  assert.throws(() => computeStatuses({ odometer: 53000, today: "2026-12-16", services: [svc({ everyKm: 0, everyMonths: 0 })] }), /فترة/);
});

test("الأرقام العربية تُقبل", () => {
  const r = computeStatuses({ odometer: "٥٣٠٠٠", today: "2026-12-16", services: [svc()] })[0];
  assert.equal(r.byKm.kmLeft, 2000);
});

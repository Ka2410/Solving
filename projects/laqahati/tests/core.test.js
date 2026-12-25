import assert from "node:assert/strict";
import { test } from "node:test";
import { SCHEDULE, flatDoses, addMonths, dueDate, status, nextDue, progress, ageLabel, isValidISODate, TOTAL_DOSES } from "../core.js";

test("بنية الجدول: زيارات مرتبة وجميع الجرعات معرّفة", () => {
  const ages = SCHEDULE.map((v) => v.ageMonths);
  for (let i = 1; i < ages.length; i++) assert.ok(ages[i] > ages[i - 1], "الزيارات مرتبة تصاعديًا");
  assert.equal(flatDoses().length, TOTAL_DOSES);
  for (const d of flatDoses()) {
    assert.ok(d.id.startsWith("v"), d.id);
    assert.ok(d.name.length > 3, d.name);
  }
});

test("إضافة أشهر تثبّت اليوم وتكبّر نهاية الشهر", () => {
  assert.equal(addMonths("2026-01-15", 2), "2026-03-15");
  assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
  assert.equal(addMonths("2026-01-31", 13), "2027-02-28");
  assert.equal(addMonths("2026-12-01", 0), "2026-12-01");
  assert.throws(() => addMonths("2026-13-01", 1), RangeError);
  assert.throws(() => addMonths("2026-02-30", 1), RangeError);
  assert.throws(() => addMonths("2026-01-15", -1), RangeError);
});

test("مواعيد الجرعات تُحسب من تاريخ الميلاد", () => {
  assert.equal(dueDate("2026-06-10", 0), "2026-06-10");
  assert.equal(dueDate("2026-06-10", 2), "2026-08-10");
  assert.equal(dueDate("2026-06-10", 12), "2027-06-10");
});

test("الحالة: تم قبل المتأخر قبل القادمة", () => {
  const rows = status("2026-01-10", ["v0d0"], "2026-03-10");
  const bcg = rows.find((r) => r.id === "v0d0");
  const pentavalent1 = rows.find((r) => r.id === "v1d0");
  const mmr1 = rows.find((r) => r.id === "v4d0");
  assert.equal(bcg.state, "done");
  assert.equal(pentavalent1.state, "overdue"); // موعده 2026-03-10 (شهران)
  assert.equal(mmr1.state, "upcoming");        // موعده 2027-01-10
});

test("nextDue يعيد أول جرعة غير منجزة بالترتيب ويتجاهل المنجزة", () => {
  assert.equal(nextDue("2026-01-10", [], "2026-01-10").id, "v0d0");
  const n = nextDue("2026-01-10", ["v0d0", "v0d1", "v0d2", "v1d0"], "2026-01-10");
  assert.equal(n.id, "v1d1");
  const all = flatDoses().map((d) => d.id);
  assert.equal(nextDue("2026-01-10", all, "2026-01-10"), null);
});

test("التقدم لا يتجاوز الإجمالي ويحصي المعرّفات الفعلية فقط", () => {
  assert.deepEqual(progress([]), { done: 0, total: TOTAL_DOSES });
  const some = flatDoses().slice(0, 5).map((d) => d.id);
  assert.deepEqual(progress(some), { done: 5, total: TOTAL_DOSES });
  assert.deepEqual(progress(["v0d0", "وهمي"]), { done: 1, total: TOTAL_DOSES });
});

test("عمر الطفل بصيغة عربية سليمة", () => {
  assert.equal(ageLabel("2026-03-10", "2026-03-10"), "حديث الولادة");
  assert.equal(ageLabel("2025-12-25", "2026-12-25"), "سنة");
  assert.equal(ageLabel("2025-11-25", "2026-12-25"), "سنة وشهر");
  assert.equal(ageLabel("2024-12-25", "2026-12-25"), "سنتان");
  assert.equal(ageLabel("2024-06-25", "2026-12-25"), "سنتان و6 أشهر");
  assert.throws(() => ageLabel("2026-12-26", "2026-12-25"), RangeError);
});

test("رفض التواريخ الوهمية والصيغ الخاطئة", () => {
  assert.equal(isValidISODate("2026-02-31"), false);
  assert.equal(isValidISODate("2026-2-3"), false);
  assert.equal(isValidISODate("2026-12-25"), true);
  assert.throws(() => status("2026-13-40", [], "2026-12-25"), RangeError);
});

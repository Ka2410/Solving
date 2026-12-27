import test from "node:test";
import assert from "node:assert/strict";
import { SCHEDULE, parseBirth, addMonths, buildSchedule, statusOf, summarize } from "../core.js";

test("تحليل تاريخ الميلاد", () => {
  assert.equal(parseBirth("2026-01-15").toISOString().slice(0, 10), "2026-01-15");
  assert.throws(() => parseBirth("2026-02-30"));
  assert.throws(() => parseBirth("bad"));
  assert.throws(() => parseBirth(""));
});

test("إضافة شهور تضبط آخر اليوم في الشهر القصير", () => {
  assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
  assert.equal(addMonths("2024-01-31", 1), "2024-02-29"); // سنة كبيسة
  assert.equal(addMonths("2026-03-15", 18), "2027-09-15");
  assert.equal(addMonths("2026-11-20", 2), "2027-01-20");
});

test("الجدول يغطي كل الجرعات بتواريخ صحيحة", () => {
  const rows = buildSchedule("2026-06-01");
  const totalDoses = SCHEDULE.reduce((s, v) => s + v.doses.length, 0);
  assert.equal(rows.length, totalDoses);
  assert.equal(totalDoses, 19);
  const bcg = rows.find(r => r.vaccine.includes("الدرن"));
  assert.equal(bcg.due, "2026-06-01");
  const mmr2 = rows.find(r => r.vaccine.includes("MMR") && r.ageMonths === 18);
  assert.equal(mmr2.due, "2027-12-01");
  assert.throws(() => buildSchedule("1-1-2026"));
});

test("تصنيف حالة الجرعة", () => {
  assert.equal(statusOf("2026-12-01", "2026-12-27"), "late");
  assert.equal(statusOf("2027-01-15", "2026-12-27"), "due-soon"); // خلال 30 يوم
  assert.equal(statusOf("2027-01-16", "2026-12-27"), "due-soon"); // خلال 20 يومًا
  assert.equal(statusOf("2027-02-15", "2026-12-27"), "upcoming"); // بعد 50 يومًا
  assert.equal(statusOf("2026-12-27", "2026-12-27"), "due-soon");
});

test("الملخص يجمع الحالات ويعطي التالي", () => {
  const rows = buildSchedule("2026-12-01");
  const s = summarize(rows, "2026-12-27");
  // المولود 1 ديسمبر: جرعات الولادة الثلاث متأخرة، والقادمة عند شهرين = 2027-02-01
  assert.equal(s.counts.late, 3);
  assert.equal(s.counts["due-soon"], 0);
  assert.ok(s.next !== null && s.next.due === "2027-02-01");
  assert.throws(() => summarize(rows, "today"));
});

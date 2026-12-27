import test from "node:test";
import assert from "node:assert/strict";
import { parseTimes, timesFromInterval, addMedication, nextDose, buildDayPlan, adherence, medEndDate, isMedActive } from "../core.js";

test("تحليل الأوقات يرتب ويميّز ويرفض", () => {
  assert.deepEqual(parseTimes("20:00, 8:00 8:00"), ["08:00", "20:00"]);
  assert.throws(() => parseTimes("25:00"));
  assert.throws(() => parseTimes("8:0"));
  assert.throws(() => parseTimes(""));
  assert.throws(() => parseTimes("8:00, 8:05, 8:10, 8:15, 8:20, 8:25, 8:30, 8:35, 8:40, 8:45, 8:50, 8:55, 9:00"));
});

test("أوقات الفاصل الثابت تلتف حول اليوم", () => {
  assert.deepEqual(timesFromInterval("08:00", 8, 3), ["00:00", "08:00", "16:00"]);
  assert.deepEqual(timesFromInterval("22:00", 5, 3), ["03:00", "08:00", "22:00"]);
  assert.throws(() => timesFromInterval("08:00", 0, 2));
  assert.throws(() => timesFromInterval("08:00", 8, 13));
});

test("إضافة دواء تتحقق من المدخلات", () => {
  const base = { name: "أسبرين", times: "08:00, 20:00", days: 30, startDate: "2026-12-27" };
  const meds = addMedication([], base);
  assert.equal(meds.length, 1);
  assert.equal(meds[0].times.length, 2);
  assert.throws(() => addMedication([], { ...base, name: "" }));
  assert.throws(() => addMedication([], { ...base, times: "8:61" }));
  assert.throws(() => addMedication([], { ...base, days: 0 }));
  assert.throws(() => addMedication([], { ...base, startDate: "27-12-2026" }));
  let list = [];
  assert.throws(() => { for (let i = 0; i < 31; i++) list = addMedication(list, { ...base, name: "د" + i }); });
  assert.equal(list.length, 30);
});

test("نهاية العلاج والنشاط بالتاريخ", () => {
  const med = addMedication([], { name: "X", times: "08:00", days: 5, startDate: "2026-12-27" })[0];
  assert.equal(medEndDate(med), "2026-12-31");
  assert.equal(isMedActive(med, "2026-12-31"), true);
  assert.equal(isMedActive(med, "2027-01-01"), false);
  assert.equal(isMedActive(med, "2026-12-26"), false);
});

test("الجرعة التالية قبل الالتفاف وبعده", () => {
  assert.deepEqual(nextDose(["08:00", "20:00"], 600), { time: "20:00", inMinutes: 600, tomorrow: false });
  const r = nextDose(["08:00", "20:00"], 1300);
  assert.equal(r.tomorrow, true);
  assert.equal(r.time, "08:00");
  assert.equal(r.inMinutes, 24 * 60 - 1300 + 480);
  assert.deepEqual(nextDose(["23:59"], 1439), { time: "23:59", inMinutes: 1440, tomorrow: true });
});

test("خطة اليوم مرتبة وتراعي نشاط الدواء", () => {
  const a = addMedication([], { name: "أ", times: "20:00, 08:00", days: 5, startDate: "2026-12-27" })[0];
  const b = addMedication([a], { name: "ب", times: "09:00", days: 3, startDate: "2026-12-25" })[1];
  const plan = buildDayPlan([a, b], "2026-12-27");
  assert.deepEqual(plan.map(p => p.time), ["08:00", "09:00", "20:00"]);
  const later = buildDayPlan([a, b], "2026-12-30");
  assert.deepEqual(later.map(p => p.time), ["08:00", "20:00"]);
});

test("الالتزام يُحسب من الحالات المسجلة فقط", () => {
  assert.equal(adherence([]), null);
  assert.equal(adherence(["taken", "taken", "skipped"]), 67);
  assert.equal(adherence(["taken", null, undefined]), 100);
});

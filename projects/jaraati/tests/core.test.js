import assert from "node:assert/strict";
import { test } from "node:test";
import { parseMedLine, parseMeds, buildSchedule, missedDoseNote } from "../core.js";

test("دواءان يندمجان في جدول مرتب صاعدًا", () => {
  const s = buildSchedule("دواء الضغط | حبة 5 مجم | 08:00,20:00 | مع الطعام\nسكر | حبة 850 مجم | 08:00,14:00,20:00");
  assert.equal(s.medCount, 2);
  assert.equal(s.doseCount, 5);
  assert.equal(s.slots.length, 3);
  assert.deepEqual(s.slots.map((x) => x.time), ["08:00", "14:00", "20:00"]);
  assert.equal(s.slots[0].items.length, 2);
  assert.equal(s.slots[0].items[0].food, "food");
});

test("تطبيع الوقت 9:5 إلى 09:05 و21:7 إلى 21:07", () => {
  assert.equal(parseMedLine("د | حبة | 9:5").times[0], "09:05");
  assert.equal(parseMedLine("د | حبة | 21:7").times[0], "21:07");
});

test("أوقات ومدخلات غير صالحة مرفوضة", () => {
  assert.throws(() => parseMedLine("د | حبة | 25:00"), RangeError);
  assert.throws(() => parseMedLine("د | حبة | 08:60"), RangeError);
  assert.throws(() => parseMedLine("د | حبة | صباحًا"), RangeError);
  assert.throws(() => parseMedLine(" | حبة | 08:00"), RangeError);
  assert.throws(() => parseMedLine("د | حبة | 08:00,08:00"), RangeError);
  assert.throws(() => parseMedLine("د | | 08:00"), RangeError);
  assert.throws(() => parseMedLine("د | حبة | 08:00 | قبل الغداء العشاء"), RangeError);
});

test("حدود القائمة: فراغ و13 دواءً مرفوضان", () => {
  assert.throws(() => parseMeds(""), RangeError);
  assert.throws(() => parseMeds(Array(13).fill("د | ح | 08:00").join("\n")), RangeError);
});

test("ملاحظة الجرعة الفائتة تحذر من المضاعفة", () => {
  assert.ok(missedDoseNote().includes("لا تضاعف"));
});

import test from "node:test";
import assert from "node:assert/strict";
import { CARE_CONSTANTS, washInstruction, bleachInstruction, dryInstruction, ironInstruction, dryCleanInstruction, careSummary } from "../core.js";

test("ثوابت المعيار الموثقة", () => {
  assert.equal(CARE_CONSTANTS.standard, "ISO 3758:2023");
  assert.deepEqual(CARE_CONSTANTS.washTempsC, [30, 40, 50, 60, 70, 95]);
  assert.deepEqual(CARE_CONSTANTS.ironMaxC, { 1: 110, 2: 150, 3: 200 });
});

test("الغسيل: عادي ولطيف ولطف شديد", () => {
  assert.match(washInstruction(40, 0).text, /غسيل عادي في الآلة عند 40/);
  assert.match(washInstruction(40, 1).text, /لطيف في الآلة عند 40/);
  assert.match(washInstruction(40, 2).text, /شديد اللطف/);
});

test("الغسيل اليدوي يعمل على مستويات أعلى", () => {
  assert.match(washInstruction(30, 0, true).text, /يدوي فقط/);
});

test("التبييض والتجفيف والتنظيف الجاف", () => {
  assert.match(bleachInstruction("not").text, /ممنوع التبييض/);
  assert.match(bleachInstruction("nonChlorine").text, /غير كلوري/);
  assert.match(dryInstruction("noTumble").text, /ممنوع المجفف/);
  assert.match(dryInstruction("tumbleLow").text, /منخفضة/);
  assert.match(dryCleanInstruction("gentle").text, /بلطف/);
});

test("الكوي: 110 و150 و200 درجة وممنوع", () => {
  assert.match(ironInstruction(1).text, /110/);
  assert.match(ironInstruction(2).text, /150/);
  assert.match(ironInstruction(3).text, /200/);
  assert.match(ironInstruction(0).text, /ممنوع الكي/);
});

test("الملخص يجمع الخطوات ويعدّ التنبيهات", () => {
  const s = careSummary({
    wash: { maxTemp: 30, bars: 2 },
    bleach: "not",
    dry: "flat",
    iron: 1,
    dryClean: "not",
  });
  assert.equal(s.steps.length, 5);
  assert.equal(s.warnings, 3);
  assert.equal(s.standard, "ISO 3758:2023");
});

test("المدخلات الرديئة ترفض", () => {
  assert.throws(() => washInstruction(45, 0), /درجات ISO/);
  assert.throws(() => washInstruction("", 0), /درجة/);
  assert.throws(() => washInstruction(40, 3), /شرطات/);
  assert.throws(() => bleachInstruction("x"), /التبييض/);
  assert.throws(() => dryInstruction("xx"), /التجفيف/);
  assert.throws(() => ironInstruction(4), /نقاط/);
  assert.throws(() => dryCleanInstruction(""), /الجاف/);
  assert.throws(() => careSummary({}), /واحدًا على الأقل/);
  assert.throws(() => careSummary(null), /كائن/);
});

test("الأرقام العربية تُقبل", () => {
  assert.match(washInstruction("٤٠", "١").text, /40/);
  assert.match(ironInstruction("٢").text, /150/);
});

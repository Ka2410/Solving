import test from "node:test";
import assert from "node:assert/strict";
import { drinkById, parseTime, validateEntry, entryMg, totalMg, remainingCap, residualMg, residualAtBedtime, capStatus, DAILY_CAP_MG } from "../core.js";

test("أنواع المشروبات والوقت", () => {
  assert.equal(drinkById("tea").mg, 47);
  assert.throws(() => drinkById("juice"));
  assert.equal(parseTime("14:30"), 870);
  assert.throws(() => parseTime("24:00"));
  assert.throws(() => parseTime("14"));
});

test("المدخلات تتحقق وتحسب", () => {
  const e = validateEntry({ drinkId: "tea", time: "08:00", count: 2 });
  assert.equal(e.mgEach, 47);
  assert.equal(entryMg(e), 94);
  assert.throws(() => validateEntry({ drinkId: "tea", time: "08:00", count: 0 }));
  assert.throws(() => validateEntry({ drinkId: "tea", time: "08:00", count: 21 }));
  assert.throws(() => validateEntry({ drinkId: "tea", time: "bad" }));
  const ov = validateEntry({ drinkId: "tea", time: "08:00", mgOverride: 60 });
  assert.equal(ov.mgEach, 60);
  assert.throws(() => validateEntry({ drinkId: "tea", time: "08:00", mgOverride: 5000 }));
});

test("الإجمالي والحد المتبقي", () => {
  const entries = [
    validateEntry({ drinkId: "espresso", time: "08:00" }),
    validateEntry({ drinkId: "tea", time: "11:00", count: 2 }),
  ];
  assert.equal(totalMg(entries), 75 + 94);
  assert.equal(remainingCap(169), DAILY_CAP_MG - 169);
  assert.equal(remainingCap(9999), 0);
});

test("البقايا بعمر النصف تنصفي كل 5 ساعات", () => {
  // 100 ملغ الساعة 14:00، النوم 00:00 (10 ساعات) → 25 ملغ
  assert.equal(residualMg(100, 840, 0), 25);
  // 100 ملغ الساعة 22:00، النوم 00:00 (ساعتان) → 100 * 0.5^(2/5) ≈ 75.8
  const r = residualMg(100, 1320, 0);
  assert.ok(Math.abs(r - 75.79) < 0.1);
  // جرعة قبل النوم بعشرين ساعة (4 أنصاف عمر) → 6.25
  assert.equal(residualMg(100, 240, 0), 6.25);
  assert.equal(residualMg(0, 0, 0), 0);
});

test("بقايا النوم لمجموعة جرعات", () => {
  const entries = [validateEntry({ drinkId: "turkish", time: "14:00" }), validateEntry({ drinkId: "turkish", time: "22:00" })];
  // 50 ملغ بعد 10 ساعات = 12.5 ، و50 بعد ساعتين ≈ 37.9 → المجموع ≈ 50.4 → مقرب 50
  const r = residualAtBedtime(entries, "00:00");
  assert.ok(Math.abs(r - 50) <= 1, "residual=" + r);
  assert.throws(() => residualAtBedtime(entries, "25:00"));
});

test("حالة الحد", () => {
  assert.equal(capStatus(0).level, "empty");
  assert.equal(capStatus(100).level, "ok");
  assert.equal(capStatus(330).level, "near");
  assert.equal(capStatus(450).level, "over");
});

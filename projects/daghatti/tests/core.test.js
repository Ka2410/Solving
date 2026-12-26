import assert from "node:assert/strict";
import { test } from "node:test";
import { entryAvg, categorize, weekSummary, validateReading } from "../core.js";

test("متوسط القراءتين لكل جلسة", () => {
  const a = entryAvg(122, 78, 124, 80);
  assert.equal(a.sys, 123);
  assert.equal(a.dia, 79);
});

test("قراءات غير منطقية مرفوضة", () => {
  assert.throws(() => validateReading(80, 120), RangeError);
  assert.throws(() => validateReading(300, 80), RangeError);
  assert.throws(() => validateReading(120, 200), RangeError);
  assert.throws(() => validateReading("عالي", 80), RangeError);
});

test("تصنيفات AHA الخمسة", () => {
  assert.equal(categorize(119, 79).key, "normal");
  assert.equal(categorize(125, 78).key, "elevated");
  assert.equal(categorize(132, 84).key, "stage1");
  assert.equal(categorize(142, 91).key, "stage2");
  assert.equal(categorize(185, 125).key, "crisis");
});

test("ملخص الأسبوع: متوسط الجلسات وعدّ الفترات", () => {
  const w = weekSummary([
    { period: "am", sys1: 122, dia1: 78, sys2: 124, dia2: 80 },
    { period: "pm", sys1: 126, dia1: 80, sys2: 128, dia2: 82 },
  ]);
  assert.equal(w.count, 2);
  assert.equal(w.avgSys, 125);
  assert.equal(w.avgDia, 80);
  assert.deepEqual(w.byPeriod, { am: 1, pm: 1 });
  assert.equal(w.category.key, "stage1");
});

test("سجل فارغ وفترات غير صالحة", () => {
  const w0 = weekSummary([]);
  assert.equal(w0.count, 0);
  assert.equal(w0.category, null);
  assert.throws(() => weekSummary([{ period: "noon", sys1: 120, dia1: 80, sys2: 122, dia2: 80 }]), RangeError);
  assert.throws(() => weekSummary("ليست قائمة"), RangeError);
});

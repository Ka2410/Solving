import assert from "node:assert/strict";
import { test } from "node:test";
import { PRESETS, unitsPerM2, wallQuantities } from "../core.js";

test("المرجع: نحو 55 طوبة/م² لحائط نص طوبة بمفاصل 1سم", () => {
  assert.ok(Math.abs(unitsPerM2("red-half", 1) - 55) < 0.2, unitsPerM2("red-half", 1));
});

test("المرجع: نحو 110 طوبة/م² للطوبة الكاملة", () => {
  assert.ok(Math.abs(unitsPerM2("red-full", 1) - 110) < 0.3, unitsPerM2("red-full", 1));
});

test("المرجع: البلوك 40×20 نحو 12 وحدة/م²", () => {
  const n = unitsPerM2("block40", 1);
  assert.ok(n > 11.3 && n < 12.1, n);
});

test("حائط 10×5م نص طوبة: العدد يطابق الحساب اليدوي (2885 بهالك 5٪)", () => {
  const w = wallQuantities({ lengthM: 10, heightM: 5, preset: "red-half" });
  assert.ok(w.units >= 2870 && w.units <= 2900, w.units);
  assert.equal(w.netM2, 50);
});

test("الفتحات تُخصم من المساحة", () => {
  const withOpen = wallQuantities({ lengthM: 10, heightM: 5, openingsM2: 10 });
  const without = wallQuantities({ lengthM: 10, heightM: 5 });
  assert.ok(withOpen.units < without.units);
});

test("المونة وأكياس الأسمنت تناسب نسبة الخلط", () => {
  const w = wallQuantities({ lengthM: 10, heightM: 5, cementKgPerM3Sand: 300 });
  assert.equal(w.cementKg, Math.round(w.mortarM3 * 300 * 10) / 10);
  assert.equal(w.cementBags, Math.ceil(w.cementKg / 50));
});

test("نوع بناء غير معروف مرفوض", () => {
  assert.throws(() => unitsPerM2("unknown"), RangeError);
});

test("فتحات أكبر من الحائط مرفوضة", () => {
  assert.throws(() => wallQuantities({ lengthM: 10, heightM: 5, openingsM2: 60 }), RangeError);
});

test("هالك سالب أو فوق 50٪ مرفوض", () => {
  assert.throws(() => wallQuantities({ lengthM: 10, heightM: 5, wastePct: -1 }), RangeError);
  assert.throws(() => wallQuantities({ lengthM: 10, heightM: 5, wastePct: 80 }), RangeError);
});

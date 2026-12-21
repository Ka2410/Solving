import assert from "node:assert/strict";
import { test } from "node:test";
import { wallArea, paintNeeds, costOf, DEFAULT_COVERAGE } from "../core.js";

test("غرفة 5×4×3 بباب ونافذتين: جدران 48.8 م²", () => {
  const r = wallArea({ length: 5, width: 4, height: 3, doors: 1, windows: 2 });
  assert.equal(r.gross, 54);
  assert.equal(r.openings, 5.2);
  assert.equal(r.net, 48.8);
});

test("اللترات: 48.8 م² بطبقتين وتغطية 10 = 9.76 لتر", () => {
  const r = paintNeeds({ length: 5, width: 4, height: 3, doors: 1, windows: 2, coats: 2, coverage: 10 });
  assert.equal(r.liters, 9.76);
});

test("الهدر 10٪ = 10.736 وتقريب العبوات 5 لتر = 3", () => {
  const r = paintNeeds({ length: 5, width: 4, height: 3, doors: 1, windows: 2, coats: 2, coverage: 10, wastePct: 10, canSize: 5 });
  assert.equal(r.withWaste, 10.74);
  assert.equal(r.cans, 3);
});

test("شمول السقف يضيف الطول×العرض", () => {
  const r = paintNeeds({ length: 5, width: 4, height: 3, coats: 1, coverage: 10, ceiling: true });
  assert.equal(r.area, 74);
});

test("التغطية الافتراضية 10 م²/لتر", () => {
  assert.equal(DEFAULT_COVERAGE, 10);
});

test("الفتحات لا تجعل المساحة سالبة", () => {
  const r = wallArea({ length: 2, width: 2, height: 2, doors: 5, windows: 5 });
  assert.equal(r.net, 0);
});

test("التكلفة = العبوات × سعر العبوة", () => {
  const needs = { cans: 3 };
  assert.equal(costOf(needs, 250), 750);
  assert.throws(() => costOf(needs, -1), RangeError);
});

test("مدخلات غير صالحة مرفوضة", () => {
  assert.throws(() => paintNeeds({ length: -5, width: 4, height: 3, coats: 1 }), RangeError);
  assert.throws(() => paintNeeds({ length: 5, width: 4, height: 3, coats: 0 }), RangeError);
  assert.throws(() => paintNeeds({ length: 5, width: 4, height: 3, coats: 1, wastePct: 150 }), RangeError);
});

test("طبقة واحدة على تغطية 12 تقلل اللترات", () => {
  const a = paintNeeds({ length: 5, width: 4, height: 3, coats: 2, coverage: 10 });
  const b = paintNeeds({ length: 5, width: 4, height: 3, coats: 1, coverage: 12 });
  assert.ok(b.liters < a.liters);
});

test("حجم عبوة 18 لتر يقلل عدد العبوات", () => {
  const r5 = paintNeeds({ length: 5, width: 4, height: 3, coats: 2, coverage: 10, wastePct: 10, canSize: 5 });
  const r18 = paintNeeds({ length: 5, width: 4, height: 3, coats: 2, coverage: 10, wastePct: 10, canSize: 18 });
  assert.equal(r5.cans, 3);
  assert.equal(r18.cans, 1);
});

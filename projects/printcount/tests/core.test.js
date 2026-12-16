import test from "node:test";
import assert from "node:assert/strict";
import { imposition, sheetsNeeded, SHEETS } from "../core.js";

test("كارت 90×50 على A4 بهامش 10 مم: 10 بالوضع المستقيم", () => {
  const r = imposition({ sheet: [210, 297], item: [90, 50], margin: 10 });
  assert.equal(r.count, 10);
  assert.equal(r.cols, 2);
  assert.equal(r.rows, 5);
  assert.equal(r.rotated, false);
  assert.equal(r.usableW, 190);
  assert.equal(r.usableH, 277);
});

test("بلا هامش: التدوير 90° يفوز بـ 12 قطعة", () => {
  const r = imposition({ sheet: [210, 297], item: [90, 50] });
  assert.equal(r.count, 12);
  assert.equal(r.rotated, true);
  assert.equal(r.cols, 4);
  assert.equal(r.rows, 3);
});

test("السمك (bleed) يضخّم الخانة ويقلل العدد", () => {
  const r = imposition({ sheet: [210, 297], item: [90, 50], bleed: 3, margin: 0 });
  assert.equal(r.cellW, 96);
  assert.equal(r.cellH, 56);
  assert.ok(r.count <= 12);
});

test("فواصل القطع (gutter) تُحتسب بين القطع لا حول الورقة", () => {
  const r = imposition({ sheet: [210, 297], item: [100, 70], gutter: 5 });
  // مستقيم: cols=floor((210+5)/105)=2، rows=floor((297+5)/75)=4 → 8
  assert.equal(r.straight.count, 8);
  // مدار: cols=floor(215/75)=2، rows=floor(302/105)=2 → 4
  assert.equal(r.rotatedLayout.count, 4);
  assert.equal(r.count, 8);
});

test("قطعة أكبر من الورقة: صفر بلا انهيار", () => {
  const r = imposition({ sheet: [210, 297], item: [300, 400] });
  assert.equal(r.count, 0);
});

test("عدد الأوراق المطلوب", () => {
  assert.equal(sheetsNeeded(500, 10), 50);
  assert.equal(sheetsNeeded(501, 10), 51);
  assert.equal(sheetsNeeded(1, 10), 1);
  assert.throws(() => sheetsNeeded(0, 10));
  assert.throws(() => sheetsNeeded(10.5, 10));
});

test("مدخلات ركيكة ترفض", () => {
  assert.throws(() => imposition({ sheet: [10, 297], item: [90, 50] }), /عرض الورقة/);
  assert.throws(() => imposition({ sheet: [210, 297], item: [90, 50], margin: 200 }), /هامش الورقة/);
  assert.throws(() => imposition({ sheet: [210, 297], item: [3, 50] }), /عرض القطعة/);
});

test("مقاسات الأوراق المعروفة موجودة", () => {
  assert.deepEqual(SHEETS.A4, [210, 297]);
  assert.deepEqual(SHEETS.A3, [297, 420]);
  assert.ok(SHEETS.SRA3);
});

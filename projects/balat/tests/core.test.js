import assert from "node:assert/strict";
import { test } from "node:test";
import { tileNeeds } from "../core.js";

test("المثال المرجعي: 4×5 م وبلاطة 60×60 و10% هدر = 62 قطعة و8 صناديق", () => {
  const r = tileNeeds({ roomW: 4, roomL: 5, tileWcm: 60, tileLcm: 60, wastePct: 10, perBox: 8, pricePerBox: 250 });
  assert.equal(r.area, 20);
  assert.equal(r.tileArea, 0.36);
  assert.equal(r.piecesExact, 55.56);
  assert.equal(r.pieces, 62);
  assert.equal(r.boxes, 8);
  assert.equal(r.cost, 2000);
});

test("قطع قُطري 15%: 3×4 م وبلاطة 30×30 = 154 قطعة و16 صندوقًا", () => {
  const r = tileNeeds({ roomW: 3, roomL: 4, tileWcm: 30, tileLcm: 30, wastePct: 15, perBox: 10, pricePerBox: 90 });
  assert.equal(r.pieces, 154);
  assert.equal(r.boxes, 16);
  assert.equal(r.cost, 1440);
});

test("هدر صفري يرفع تحذيرًا ولا يزيد القطع فوق السقف", () => {
  const r = tileNeeds({ roomW: 4, roomL: 5, tileWcm: 60, tileLcm: 60, wastePct: 0, perBox: 8 });
  assert.equal(r.pieces, 56);
  assert.ok(r.advisory && r.advisory.length > 10);
});

test("هدر مرتفع فوق 25% يرفع تحذيرًا", () => {
  const r = tileNeeds({ roomW: 4, roomL: 5, tileWcm: 60, tileLcm: 60, wastePct: 30 });
  assert.ok(r.advisory && r.advisory.length > 10);
});

test("صناديق صفرية تعطي قيمة فارغة بلا كلفة", () => {
  const r = tileNeeds({ roomW: 4, roomL: 5, tileWcm: 60, tileLcm: 60, wastePct: 10, perBox: 0 });
  assert.equal(r.boxes, null);
  assert.equal(r.cost, null);
});

test("بلاطة مستطيلة 20×120 على 2×2.5 م", () => {
  const r = tileNeeds({ roomW: 2, roomL: 2.5, tileWcm: 20, tileLcm: 120, wastePct: 10, perBox: 4 });
  assert.equal(r.tileArea, 0.24);
  assert.equal(r.pieces, Math.ceil((5 / 0.24) * 1.1 - 1e-9));
});

test("رفض الأبعاد الصفرية والسالبة", () => {
  assert.throws(() => tileNeeds({ roomW: 0, roomL: 5, tileWcm: 60, tileLcm: 60 }), RangeError);
  assert.throws(() => tileNeeds({ roomW: 4, roomL: -5, tileWcm: 60, tileLcm: 60 }), RangeError);
  assert.throws(() => tileNeeds({ roomW: 4, roomL: 5, tileWcm: 0, tileLcm: 60 }), RangeError);
});

test("رفض نسبة الهدر فوق 100 وكسور الصندوق", () => {
  assert.throws(() => tileNeeds({ roomW: 4, roomL: 5, tileWcm: 60, tileLcm: 60, wastePct: 101 }), RangeError);
  assert.throws(() => tileNeeds({ roomW: 4, roomL: 5, tileWcm: 60, tileLcm: 60, perBox: 2.5 }), RangeError);
});

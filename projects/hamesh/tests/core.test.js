import assert from "node:assert/strict";
import { test } from "node:test";
import { fromPrice, priceForMargin, priceForMarkup } from "../core.js";

test("المثال المرجعي: تكلفة 60 وسعر 100 = هامش 40% وتوصيف 66.67%", () => {
  const r = fromPrice({ cost: 60, price: 100 });
  assert.equal(r.profit, 40);
  assert.equal(r.marginPct, 40);
  assert.equal(r.markupPct, 66.67);
});

test("سعر الهامش المستهدف: تكلفة 70 بهامش 30% = 100 (المصدر: inFlow)", () => {
  const r = priceForMargin({ cost: 70, marginPct: 30 });
  assert.equal(r.price, 100);
  assert.equal(r.profit, 30);
});

test("فخ التوصيف: تكلفة 60 بتوصيف 40% = سعر 84 بهامش فعلي 28.57% (المصدر: Shopify)", () => {
  const r = priceForMarkup({ cost: 60, markupPct: 40 });
  assert.equal(r.price, 84);
  assert.equal(r.marginPct, 28.57);
  assert.ok(r.advisory && r.advisory.length > 10);
});

test("البيع بالتكلفة يعطي هامشًا وتوصيفًا صفريين", () => {
  const r = fromPrice({ cost: 100, price: 100 });
  assert.equal(r.marginPct, 0);
  assert.equal(r.markupPct, 0);
});

test("هامش 50% يحتاج مضاعفة التكلفة", () => {
  const r = priceForMargin({ cost: 40, marginPct: 50 });
  assert.equal(r.price, 80);
});

test("رفض التكلفة الصفرية والسعر دون التكلفة", () => {
  assert.throws(() => fromPrice({ cost: 0, price: 10 }), RangeError);
  assert.throws(() => fromPrice({ cost: 100, price: 90 }), RangeError);
});

test("رفض هامش 100% أو صفرًا", () => {
  assert.throws(() => priceForMargin({ cost: 70, marginPct: 100 }), RangeError);
  assert.throws(() => priceForMargin({ cost: 70, marginPct: 0 }), RangeError);
});

test("رفض توصيف صفر وتكلفة صفر", () => {
  assert.throws(() => priceForMarkup({ cost: 60, markupPct: 0 }), RangeError);
  assert.throws(() => priceForMarkup({ cost: 0, markupPct: 40 }), RangeError);
});

test("الهامش دائمًا أصغر من التوصيف للربح الموجب", () => {
  const r = fromPrice({ cost: 30, price: 90 });
  assert.ok(r.marginPct < r.markupPct);
});

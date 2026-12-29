import assert from "node:assert/strict";
import { test } from "node:test";
import { dccCheck, cashConvert, rankQuotes } from "../core.js";

test("عرض DCC بهامش 4.17% يُرفض مع توفير 200", () => {
  const r = dccCheck({ localAmount: 100, offeredHome: 5000, marketRate: 48 });
  assert.equal(r.fairHome, 4800);
  assert.equal(r.markupPct, 4.17);
  assert.equal(r.extraCost, 200);
  assert.equal(r.effectiveRate, 50);
  assert.equal(r.verdict, "refuse");
});

test("هامش صغير (0.21%) مقبول", () => {
  const r = dccCheck({ localAmount: 100, offeredHome: 4810, marketRate: 48 });
  assert.equal(r.markupPct, 0.21);
  assert.equal(r.verdict, "accept");
});

test("قيم غير صالحة مرفوضة", () => {
  assert.throws(() => dccCheck({ localAmount: 0, offeredHome: 100, marketRate: 48 }), RangeError);
  assert.throws(() => dccCheck({ localAmount: 100, offeredHome: 100, marketRate: 0 }), RangeError);
  assert.throws(() => dccCheck({ localAmount: -5, offeredHome: 100, marketRate: 48 }), RangeError);
});

test("عمولة 1% + رسوم 50 على 10000 = 1.5%", () => {
  const c = cashConvert({ amount: 10000, pctFee: 1, flatFee: 50 });
  assert.equal(c.totalFee, 150);
  assert.equal(c.net, 9850);
  assert.equal(c.costPct, 1.5);
  assert.throws(() => cashConvert({ amount: 100, pctFee: 60, flatFee: 0 }), RangeError);
});

test("ترتيب العروض: الأرخص أولًا", () => {
  const ranked = rankQuotes([
    { name: "بنك", amount: 10000, pctFee: 2, flatFee: 100 },
    { name: "تطبيق", amount: 10000, pctFee: 0.5, flatFee: 20 },
    { name: "صراف مطار", amount: 10000, pctFee: 5, flatFee: 0 },
  ]);
  assert.deepEqual(ranked.map((r) => r.name), ["تطبيق", "بنك", "صراف مطار"]);
  assert.throws(() => rankQuotes([]), RangeError);
});

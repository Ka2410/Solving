import assert from "node:assert/strict";
import { test } from "node:test";
import { transferCost, benchmarkNote, AVG_GLOBAL_PCT } from "../core.js";

test("هامش صرف 4% مع بلا رسوم = كلفة 4% ويستلم 48000", () => {
  const r = transferCost({ sentAmount: 1000, flatFee: 0, pctFeePct: 0, appliedRate: 48, midRate: 50 });
  assert.equal(r.received, 48000);
  assert.equal(r.benchmark, 50000);
  assert.equal(r.costPct, 4);
  assert.equal(r.verdict, "moderate");
  assert.equal(r.excessOverTarget, 500);
});

test("كلفة 1% جيدة وبلا زيادة عن الهدف", () => {
  const r = transferCost({ sentAmount: 1000, flatFee: 0, pctFeePct: 0, appliedRate: 49.5, midRate: 50 });
  assert.equal(r.costPct, 1);
  assert.equal(r.verdict, "good");
  assert.equal(r.excessOverTarget, 0);
});

test("كلفة 12% عالية بزيادة 4500 عن الهدف", () => {
  const r = transferCost({ sentAmount: 1000, flatFee: 0, pctFeePct: 0, appliedRate: 44, midRate: 50 });
  assert.equal(r.costPct, 12);
  assert.equal(r.verdict, "high");
  assert.equal(r.excessOverTarget, 4500);
});

test("رسوم فقط بلا هامش صرف: 50 ثابتة + 1% على 10000 عند 48 = 1.5%", () => {
  const r = transferCost({ sentAmount: 10000, flatFee: 50, pctFeePct: 1, appliedRate: 48, midRate: 48 });
  assert.equal(r.costPct, 1.5);
  assert.equal(r.received, 472824);
});

test("قيم غير صالحة مرفوضة", () => {
  assert.throws(() => transferCost({ sentAmount: 0, flatFee: 0, pctFeePct: 0, appliedRate: 48, midRate: 50 }), RangeError);
  assert.throws(() => transferCost({ sentAmount: 1000, flatFee: 0, pctFeePct: 0, appliedRate: 48, midRate: 0 }), RangeError);
  assert.throws(() => transferCost({ sentAmount: 1000, flatFee: 2000, pctFeePct: 0, appliedRate: 48, midRate: 50 }), RangeError);
  assert.throws(() => transferCost({ sentAmount: 1000, flatFee: 0, pctFeePct: 60, appliedRate: 48, midRate: 50 }), RangeError);
});

test("ملاحظة المرجع تسرد المتوسط العالمي", () => {
  assert.ok(benchmarkNote().includes("6.62"));
  assert.equal(AVG_GLOBAL_PCT, 6.62);
});

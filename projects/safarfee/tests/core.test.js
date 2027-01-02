import assert from "node:assert/strict";
import { test } from "node:test";
import { compareCosts, dccBreakEven, effectivePct } from "../core.js";

test("100 وحدة برسوم 2.75% وDCC 5%: الفارق 2.25 ورفض DCC", () => {
  const r = compareCosts({ amount: 100, foreignFeePct: 2.75, dccPct: 5, fixedFee: 0 });
  assert.equal(r.local, 102.75);
  assert.equal(r.dcc, 105);
  assert.equal(r.extraDcc, 2.25);
  assert.equal(r.declineDcc, true);
});

test("الرسوم الثابتة تُضاف للطرفين بالتساوي فلا تغير الفارق", () => {
  const r = compareCosts({ amount: 100, foreignFeePct: 2.75, dccPct: 5, fixedFee: 7 });
  assert.equal(r.local, 109.75);
  assert.equal(r.dcc, 112);
  assert.equal(r.extraDcc, 2.25);
});

test("هامش تعادل بسيط = الرسوم نفسها بلا رسوم ثابتة", () => {
  assert.equal(dccBreakEven({ amount: 100, foreignFeePct: 2.75, fixedFee: 0 }), 2.75);
});

test("رسوم ثابتة ترفع هامش التعادل", () => {
  assert.equal(dccBreakEven({ amount: 100, foreignFeePct: 2.75, fixedFee: 5 }), 7.75);
});

test("النسبة الفعلية للسحب الصغير أعلى", () => {
  assert.equal(effectivePct({ amount: 10, foreignFeePct: 2.75, fixedFee: 5 }), 52.75);
  assert.equal(effectivePct({ amount: 500, foreignFeePct: 2.75, fixedFee: 5 }), 3.75);
});

test("DCC أقل من رسوم البنك: القبول منطقي", () => {
  const r = compareCosts({ amount: 200, foreignFeePct: 3, dccPct: 1.5 });
  assert.equal(r.declineDcc, false);
  assert.ok(r.extraDcc < 0);
});

test("مبلغ صفر مرفوض", () => {
  assert.throws(() => compareCosts({ amount: 0, foreignFeePct: 2, dccPct: 5 }), RangeError);
});

test("نسب سالبة مرفوضة", () => {
  assert.throws(() => compareCosts({ amount: 100, foreignFeePct: -1, dccPct: 5 }), RangeError);
  assert.throws(() => dccBreakEven({ amount: 100, foreignFeePct: -1, fixedFee: 0 }), RangeError);
});

test("تقريب خانتين عشريتين", () => {
  const r = compareCosts({ amount: 33.33, foreignFeePct: 2.75, dccPct: 4.99, fixedFee: 0 });
  assert.equal(r.local, 34.25);
  assert.equal(r.dcc, 34.99);
});

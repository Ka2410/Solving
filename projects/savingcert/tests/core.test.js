import test from "node:test";
import assert from "node:assert/strict";
import { project, compare } from "../core.js";

test("شهادة 22% ثلاث سنوات بضريبة 20% ودفع شهري", () => {
  const r = project({ principal: 100000, rates: [22], years: 3, payout: "monthly", taxRate: 0.2 });
  assert.equal(r.grossInterest, 66000);
  assert.equal(r.taxAmount, 13200);
  assert.equal(r.netInterest, 52800);
  assert.equal(r.totalAtMaturity, 152800);
  assert.equal(r.monthlyGross, 1833.33);
  assert.equal(r.monthlyNet, 1466.66);
  assert.equal(r.netApyPct, 17.6);
});

test("معدل متدرج (22/19/17) يجمع كل سنة بمعدلها", () => {
  const r = project({ principal: 100000, rates: [22, 19, 17], years: 3, payout: "maturity", taxRate: 0.2 });
  assert.equal(r.grossInterest, 58000);
  assert.equal(r.netInterest, 46400);
  assert.equal(r.monthlyNet, 0, "لا دفع شهري في خيار الاستحقاق");
});

test("بلا ضريبة: الصافي = الإجمالي", () => {
  const r = project({ principal: 50000, rates: [20], years: 1, payout: "monthly", taxRate: 0 });
  assert.equal(r.grossInterest, 10000);
  assert.equal(r.netInterest, 10000);
  assert.equal(r.taxAmount, 0);
  assert.equal(r.monthlyNet, 833.33);
});

test("المقارنة ترتب حسب الصافي وتحسب الفرق", () => {
  const { ranked } = compare([
    { principal: 100000, rates: [20], years: 3, payout: "maturity", taxRate: 0.2 },
    { principal: 100000, rates: [22], years: 3, payout: "monthly", taxRate: 0.2 },
  ]);
  assert.equal(ranked[0].netInterest, 52800);
  assert.equal(ranked[0].gapVsBest, 0);
  assert.equal(ranked[1].netInterest, 48000);
  assert.equal(ranked[1].gapVsBest, 4800);
});

test("مدخلات ركيكة ترفض برسائل واضحة", () => {
  assert.throws(() => project({ principal: 500, rates: [20], years: 1 }), /المبلغ/);
  assert.throws(() => project({ principal: 100000, rates: [-5], years: 1 }), /معدل/);
  assert.throws(() => project({ principal: 100000, rates: [45], years: 1 }), /معدل/);
  assert.throws(() => project({ principal: 100000, rates: [20], years: 0 }), /سنوات/);
  assert.throws(() => project({ principal: 100000, rates: [20], years: 1, taxRate: 0.9 }), /الضريبة/);
  assert.throws(() => project({ principal: 100000, rates: [22, 19, 17, 15], years: 3 }), /المعدلات/);
});

test("الأرقام العربية تُقبل في المدخلات", () => {
  const r = project({ principal: "١٠٠٠٠٠", rates: ["٢٢"], years: "٣", payout: "monthly", taxRate: 0 });
  assert.equal(r.netInterest, 66000);
});

test("شهادة واحدة لا تكفي للمقارنة", () => {
  assert.throws(() => compare([{ principal: 1000, rates: [20], years: 1 }]), /شهادتين/);
});

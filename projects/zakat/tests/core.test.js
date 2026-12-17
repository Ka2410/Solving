import test from "node:test";
import assert from "node:assert/strict";
import { zakat } from "../core.js";

test("المزكاة لا تجب قبل بلوغ النصاب بمعيار الذهب", () => {
  const r = zakat({ cash: 100000, goldPrice: 6000, standard: "gold" });
  assert.equal(r.nisab, 510000);
  assert.equal(r.eligible, false);
  assert.equal(r.amount, 0);
});

test("2.5% من الصافي بعد بلوغ النصاب", () => {
  const r = zakat({ cash: 600000, goldPrice: 6000, standard: "gold" });
  assert.equal(r.zakatable, 600000);
  assert.equal(r.eligible, true);
  assert.equal(r.amount, 15000);
});

test("معيار الفضة: النصاب 595 جرام × سعر الجرام", () => {
  const r = zakat({ cash: 42000, silverPrice: 70, standard: "silver" });
  assert.equal(r.nisab, 41650);
  assert.equal(r.eligible, true);
  assert.equal(r.amount, 1050);
});

test("قيمة الذهب والفضة تدخل المزكاة", () => {
  const r = zakat({ cash: 0, goldGrams: 100, goldPrice: 3000, silverGrams: 200, silverPrice: 70, goldPrice2: undefined, standard: "gold" });
  assert.equal(r.goldValue, 300000);
  assert.equal(r.silverValue, 14000);
});

test("الديون الواقعة عليك تُخصم من المزكاة", () => {
  const r = zakat({ cash: 100000, owedByYou: 40000, silverPrice: 80, standard: "silver" });
  assert.equal(r.zakatable, 60000);
  assert.equal(r.nisab, 47600);
  assert.equal(r.amount, 1500);
});

test("المزكاة لا تصبح سالبة لو الديون أكبر", () => {
  const r = zakat({ cash: 1000, owedByYou: 5000, goldPrice: 100, standard: "gold" });
  assert.equal(r.zakatable, 0);
  assert.equal(r.eligible, false);
});

test("الأرقام العربية تُقبل", () => {
  const r = zakat({ cash: "١٠٠٠٠٠", goldPrice: "١٠٠٠", standard: "gold" });
  assert.equal(r.zakatable, 100000);
  assert.equal(r.amount, 2500);
});

test("مدخلات ركيكة ترفض", () => {
  assert.throws(() => zakat({ cash: -5, goldPrice: 100 }), /النقود/);
  assert.throws(() => zakat({ goldGrams: 10 }), /سعر جرام الذهب/);
  assert.throws(() => zakat({ silverGrams: 10 }), /سعر جرام الفضة/);
  assert.throws(() => zakat({ cash: "abc", goldPrice: 100 }), /النقود/);
});

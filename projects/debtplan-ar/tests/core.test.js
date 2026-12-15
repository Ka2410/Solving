import test from "node:test";
import assert from "node:assert/strict";
import { simulate, compareStrategies, validateDebts } from "../core.js";

const DEBTS = [
  { name: "بطاقة", balance: 10000, rate: 24, minPayment: 500 },
  { name: "قسط سيارة", balance: 40000, rate: 12, minPayment: 2000 },
  { name: "قرض شخصي", balance: 20000, rate: 18, minPayment: 1000 },
];

test("التحقق يرفض الشاذ", () => {
  assert.throws(() => validateDebts([]));
  assert.throws(() => validateDebts([{ name: "x", balance: 0, rate: 10, minPayment: 100 }]));
  assert.throws(() => validateDebts([{ name: "x", balance: 100, rate: 10, minPayment: 0 }]));
  assert.throws(() => validateDebts([{ name: "x", balance: -5, rate: 10, minPayment: 100 }]));
  assert.throws(() => simulate({ debts: DEBTS, monthlyBudget: 1000, strategy: "weird" }));
});

test("دين واحد بلا فائدة يُسدد بعدد أقساط محدد", () => {
  const r = simulate({ debts: [{ name: "قرض", balance: 1200, rate: 0, minPayment: 100 }], monthlyBudget: 100, strategy: "snowball" });
  assert.equal(r.months, 12);
  assert.equal(r.totalInterest, 0);
  assert.equal(r.payoffOrder.length, 1);
  assert.equal(r.payoffOrder[0].month, 12);
});

test("ميزانية تساوي مجموع الحد الأدنى تعمل بلا فائض", () => {
  const r = simulate({ debts: [{ name: "قرض", balance: 500, rate: 0, minPayment: 250 }, { name: "قرض2", balance: 500, rate: 0, minPayment: 250 }], monthlyBudget: 500, strategy: "snowball" });
  assert.equal(r.months, 2);
  assert.equal(r.payoffOrder.length, 2);
});

test("ميزانية أقل من مجموع الحد الأدنى ترفض", () => {
  assert.throws(() => simulate({ debts: DEBTS, monthlyBudget: 3000, strategy: "snowball" }));
});

test("كرة الثلج تسدد الأصغر أولًا", () => {
  const r = simulate({ debts: DEBTS, monthlyBudget: 5000, strategy: "snowball" });
  assert.equal(r.payoffOrder[0].name, "بطاقة");
  assert.ok(r.months < 30);
});

test("الانهيار الجليدي يسدد الأعلى فائدة أولًا ولا يزيد الفائدة", () => {
  const s = simulate({ debts: DEBTS, monthlyBudget: 5000, strategy: "snowball" });
  const a = simulate({ debts: DEBTS, monthlyBudget: 5000, strategy: "avalanche" });
  assert.equal(a.payoffOrder[0].name, "بطاقة");
  assert.ok(a.totalInterest <= s.totalInterest, "avalanche interest " + a.totalInterest + " vs " + s.totalInterest);
});

test("الميزانية الكبيرة تختصر المدة والفوائد", () => {
  const big = simulate({ debts: DEBTS, monthlyBudget: 10000, strategy: "snowball" });
  const small = simulate({ debts: DEBTS, monthlyBudget: 5000, strategy: "snowball" });
  assert.ok(big.months < small.months);
  assert.ok(big.totalInterest < small.totalInterest);
});

test("فائدة عالية وميزانية ضعيفة لا تنتهي", () => {
  assert.throws(() => simulate({ debts: [{ name: "فخ", balance: 100000, rate: 40, minPayment: 500 }], monthlyBudget: 600, strategy: "snowball" }));
});

test("المقارنة تعيد الاستراتيجيتين", () => {
  const c = compareStrategies({ debts: DEBTS, monthlyBudget: 5000 });
  assert.ok(c.snowball && c.avalanche);
  assert.ok(c.snowball.months > 0 && c.avalanche.months > 0);
});

test("الأرقام العربية تُقبل", () => {
  const r = simulate({ debts: [{ name: "قرض", balance: "١٢٠٠", rate: "٠", minPayment: "١٠٠" }], monthlyBudget: "١٠٠", strategy: "snowball" });
  assert.equal(r.months, 12);
});

test("الحساب حتمي", () => {
  const a = compareStrategies({ debts: DEBTS, monthlyBudget: 5000 });
  const b = compareStrategies({ debts: DEBTS, monthlyBudget: 5000 });
  assert.deepEqual(a, b);
});

import test from "node:test";
import assert from "node:assert/strict";
import { computeDues, dailyWage, positiveNumber, EXIT_REASONS } from "../core.js";

test("المعرفات معروفة والتحقق يرفض الشاذ", () => {
  assert.equal(EXIT_REASONS.length, 7);
  assert.throws(() => computeDues({ reason: "unknown", monthlyWage: 9000, years: 3 }));
  assert.throws(() => computeDues({ reason: "fixed_term_end", monthlyWage: 0, years: 3 }));
  assert.throws(() => computeDues({ reason: "fixed_term_end", monthlyWage: 9000, years: 60 }));
  assert.throws(() => positiveNumber("أبجد", "اختبار"));
});

test("أجر اليوم = الأجر الشهري × 12 ÷ 365", () => {
  assert.equal(Math.round(dailyWage(9000)), 296);
});

test("رصيد إجازات يُدفع لأي سبب خروج", () => {
  const r = computeDues({ reason: "resignation", monthlyWage: 12000, years: 2, leaveDays: 10 });
  assert.equal(r.leaveValue, 3945);
  assert.equal(r.items.length, 1);
  assert.equal(r.items[0].article, "م.125");
});

test("الفصل التعسفي: شهران لكل سنة + المهلة", () => {
  const r = computeDues({ reason: "unfair_dismissal", monthlyWage: 9000, years: 3, leaveDays: 0, noticeMonths: 2 });
  assert.equal(r.items.find((i) => i.article === "م.165").amount, 54000);
  assert.equal(r.items.find((i) => i.article === "م.164").amount, 18000);
  assert.equal(r.total, 72000);
});

test("العقد المحدد: شهر لكل سنة", () => {
  const r = computeDues({ reason: "fixed_term_end", monthlyWage: 7000, years: 4, leaveDays: 0 });
  assert.equal(r.items[0].amount, 28000);
});

test("الإنهاء الاقتصادي: 5 سنوات شهرًا ثم شهر ونصف", () => {
  const r = computeDues({ reason: "economic", monthlyWage: 10000, years: 8, leaveDays: 0 });
  assert.equal(r.items[0].amount, 50000);
  assert.equal(r.items[1].amount, 45000);
  assert.equal(r.total, 95000);
});

test("ما بعد الستين: نص شهر × أول 5 ثم شهر × الباقي", () => {
  const r = computeDues({ reason: "post60", monthlyWage: 8000, years: 8, leaveDays: 0 });
  assert.equal(r.items[0].amount, 20000);
  assert.equal(r.items[1].amount, 24000);
  assert.equal(r.total, 44000);
});

test("الوفاة: أجر شهران بحد أدنى 1000", () => {
  const low = computeDues({ reason: "death", monthlyWage: 300, years: 1, leaveDays: 0 });
  assert.equal(low.items[0].amount, 1000);
  const high = computeDues({ reason: "death", monthlyWage: 9000, years: 1, leaveDays: 0 });
  assert.equal(high.items[0].amount, 18000);
});

test("الاستقالة بلا رصيد إجازات = صفر بنود مع ملاحظة م.167", () => {
  const r = computeDues({ reason: "resignation", monthlyWage: 9000, years: 2, leaveDays: 0 });
  assert.equal(r.total, 0);
  assert.ok(r.notes.some((n) => n.includes("م.167")));
});

test("الإجمالي يساوي مجموع البنود دائمًا", () => {
  for (const reason of EXIT_REASONS.map((r) => r.id)) {
    const r = computeDues({ reason, monthlyWage: 9500, years: 6.5, leaveDays: 12, noticeMonths: 1 });
    assert.equal(r.total, r.items.reduce((s, i) => s + i.amount, 0));
  }
});

test("سنوات عشرية مقبولة وتولد ملاحظة تفسير", () => {
  const r = computeDues({ reason: "unfair_dismissal", monthlyWage: 9000, years: 2.5, leaveDays: 0 });
  assert.equal(r.items[0].amount, 45000);
  assert.ok(r.notes.some((n) => n.includes("عشرية")));
});

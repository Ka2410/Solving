import test from "node:test";
import assert from "node:assert/strict";
import { monthlyBill, marginalRate, applianceCosts, TARIFFS, FLAT_RATE } from "../core.js";

test("الفاتورة التراكمية تطابق الجداول المنشورة", () => {
  assert.equal(monthlyBill(50), 34);
  assert.equal(monthlyBill(200), 196.5);
  assert.equal(monthlyBill(350), 454.5);
  assert.equal(monthlyBill(500), 781.5);
  assert.equal(monthlyBill(1000), 1948.5);
});

test("فوق 1000 ك.و.ه: معدل مسطح على كامل الاستهلاك", () => {
  assert.equal(monthlyBill(1100), Math.round(1100 * 2.74 * 100) / 100);
  assert.ok(monthlyBill(1001) - monthlyBill(1000) > 100, "flat rule jump");
});

test("السعر الحدي حسب الشريحة", () => {
  assert.equal(marginalRate(30), 0.68);
  assert.equal(marginalRate(150), 1.15);
  assert.equal(marginalRate(400), 2.18);
  assert.equal(marginalRate(1000), 2.74);
});

test("الجهاز = قدرة × ساعات × أيام ÷ 1000", () => {
  const r = applianceCosts({ baselineKwh: 200, appliances: [{ name: "تكييف", watts: 1500, hoursPerDay: 8 }] });
  assert.equal(r.rows[0].kwh, 360);
});

test("كلفة الجهاز تُحسب على الشرائح الحدية فوق أساسك", () => {
  const r = applianceCosts({ baselineKwh: 200, appliances: [{ name: "تكييف", watts: 1500, hoursPerDay: 8 }] });
  assert.equal(r.rows[0].monthlyCost, Math.round((monthlyBill(560) - monthlyBill(200)) * 100) / 100);
  assert.equal(r.rows[0].monthlyCost, 715.8);
});

test("إجمالي الفاتورة = فاتورة الأساس + الاستهلاك الجديد", () => {
  const r = applianceCosts({ baselineKwh: 200, appliances: [{ name: "سخان", watts: 2000, hoursPerDay: 1 }, { name: "ثلاجة", watts: 150, hoursPerDay: 24 }] });
  assert.equal(r.totalKwh, 368);
  assert.equal(r.baselineBill, monthlyBill(200));
  assert.equal(r.totalBill, monthlyBill(r.totalKwh));
});

test("تحذير تجاوز العتبة المسطحة", () => {
  const r = applianceCosts({ baselineKwh: 950, appliances: [{ name: "تكييف", watts: 1500, hoursPerDay: 4 }] });
  assert.ok(r.totalKwh > 1000);
  assert.ok(r.warnings.some((w) => w.includes("1,000")));
});

test("بلا تجاوز لا تحذير", () => {
  const r = applianceCosts({ baselineKwh: 200, appliances: [{ name: "مروحة", watts: 60, hoursPerDay: 6 }] });
  assert.equal(r.warnings.length, 0);
});

test("أيام مرجعية مختلفة تعمل", () => {
  const r = applianceCosts({ baselineKwh: 100, days: 15, appliances: [{ name: "سخان", watts: 2000, hoursPerDay: 1 }] });
  assert.equal(r.rows[0].kwh, 30);
});

test("مدخلات ركيكة ترفض", () => {
  assert.throws(() => applianceCosts({ baselineKwh: -5, appliances: [{ watts: 100, hoursPerDay: 1 }] }));
  assert.throws(() => applianceCosts({ baselineKwh: 100, appliances: [] }));
  assert.throws(() => applianceCosts({ baselineKwh: 100, appliances: [{ name: "x", watts: 0, hoursPerDay: 1 }] }));
  assert.throws(() => applianceCosts({ baselineKwh: 100, appliances: [{ name: "x", watts: 100, hoursPerDay: 0 }] }));
  assert.throws(() => monthlyBill("أبجد"));
  assert.throws(() => monthlyBill(-1));
});

test("الأرقام العربية تُقبل", () => {
  assert.equal(monthlyBill("٢٠٠"), 196.5);
});

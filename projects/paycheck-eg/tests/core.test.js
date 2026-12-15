import test from "node:test";
import assert from "node:assert/strict";
import { employeeInsurance, annualTaxable, taxFromTaxable, netPay, BRACKETS } from "../core.js";

test("شرائح الضريبة محددة ومتسلسلة", () => {
  assert.equal(BRACKETS.length, 7);
  assert.equal(BRACKETS[0].rate, 0);
  assert.equal(BRACKETS[BRACKETS.length - 1].rate, 0.275);
});

test("التأمينات: 11% من الأجر التأميني داخل سقف 16,700 وأرضية 2,700", () => {
  assert.equal(employeeInsurance(20000).base, 16700);
  assert.equal(employeeInsurance(20000).amount, 1837);
  assert.equal(employeeInsurance(1500).base, 2700);
  assert.equal(employeeInsurance(1500).amount, 297);
  assert.equal(employeeInsurance(12000, 10000).base, 10000);
  assert.equal(employeeInsurance(12000, 10000).amount, 1100);
});

test("الدخل الخاضع = (الإجمالي − التأمينات) × 12 − الإعفاءات", () => {
  const r = annualTaxable(20000, null, 20000, 40000);
  assert.equal(r.insuranceMonthly, 1837);
  assert.equal(r.taxable, 240000 - 22044 - 20000 - 40000);
});

test("ضريبة الشرائح التراكمية على 100 ألف", () => {
  const r = taxFromTaxable(100000);
  assert.equal(r.total, 9750);
  assert.equal(r.flatRule, false);
  assert.equal(r.bands.length, 4);
});

test("صفر دخول خاضع = صفر ضريبة", () => {
  assert.equal(taxFromTaxable(0).total, 0);
  assert.equal(taxFromTaxable(40000).total, 0);
});

test("قاعدة المعدل الموحد فوق 1.2 مليون على كامل الدخل", () => {
  const r = taxFromTaxable(1300000);
  assert.equal(r.flatRule, true);
  assert.equal(r.total, Math.round(1300000 * 0.275));
  assert.equal(r.bands.length, 1);
});

test("الصافي = الإجمالي − تأمينات − ضريبة شهرية − خصومات", () => {
  const r = netPay({ monthlyGross: 20000, exemptionAnnual: 20000, exemptBandAnnual: 40000 });
  assert.equal(r.insuranceMonthly, 1837);
  assert.equal(r.taxAnnual, Math.round((20000 - 1837) * 12 - 20000 - 40000 === 0 ? 0 : taxFromTaxable((20000 - 1837) * 12 - 20000 - 40000).total));
  assert.equal(r.net, r.gross - r.insuranceMonthly - r.taxMonthly);
});

test("الراتب المنخفض يخرج صافيًا أعلى من الضريبة صفر", () => {
  const r = netPay({ monthlyGross: 5000, exemptionAnnual: 20000, exemptBandAnnual: 40000 });
  assert.equal(r.taxAnnual, 0);
  assert.ok(r.net > 0);
});

test("خصومات أخرى تُخصم شهريًا", () => {
  const a = netPay({ monthlyGross: 20000 });
  const b = netPay({ monthlyGross: 20000, otherDeductionsMonthly: 500 });
  assert.equal(b.net, a.net - 500);
});

test("مدخلات ركيكة ترفض", () => {
  assert.throws(() => netPay({ monthlyGross: -1 }));
  assert.throws(() => netPay({ monthlyGross: "أبجد" }));
  assert.throws(() => netPay({ monthlyGross: 9000, otherDeductionsMonthly: -5 }));
  assert.throws(() => employeeInsurance(9000, -1));
});

test("الأرقام العربية تُقبل", () => {
  assert.equal(employeeInsurance("٩٠٠٠").base, 9000);
});

test("تحذير الإعفاء المحدث موجود دائمًا", () => {
  const r = netPay({ monthlyGross: 20000 });
  assert.ok(r.warnings.some((w) => w.includes("60 ألف")));
});

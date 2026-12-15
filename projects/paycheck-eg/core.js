export const BRACKETS = Object.freeze([
  { upTo: 40000, rate: 0 },
  { upTo: 55000, rate: 0.10 },
  { upTo: 70000, rate: 0.15 },
  { upTo: 200000, rate: 0.20 },
  { upTo: 400000, rate: 0.225 },
  { upTo: 1200000, rate: 0.25 },
  { upTo: Infinity, rate: 0.275 },
]);
export const TOP_FLAT_THRESHOLD = 1200000;
export const TOP_FLAT_RATE = 0.275;
export const INSURANCE_RATE = 0.11;
export const INSURANCE_MIN = 2700;
export const INSURANCE_MAX = 16700;

export function money(value, label, { max = 100000000 } = {}) {
  const n = typeof value === "number" ? value : Number(String(value ?? "").trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)));
  if (!Number.isFinite(n) || n < 0 || n > max) throw new RangeError(label + " يجب أن يكون رقمًا بين 0 و " + max + ".");
  return n;
}

// Employee pays 11% of the insurable wage, clamped to the 2026 official floor/ceiling.
export function employeeInsurance(monthlyGross, declaredWage = null) {
  const gross = money(monthlyGross, "الراتب الإجمالي");
  let base = declaredWage === null || declaredWage === "" ? gross : money(declaredWage, "الأجر التأميني");
  base = Math.min(Math.max(base, INSURANCE_MIN), INSURANCE_MAX);
  return { base: Math.round(base), amount: Math.round(base * INSURANCE_RATE) };
}

export function annualTaxable(monthlyGross, declaredWage = null, exemptionAnnual = 20000, exemptBandAnnual = 40000) {
  const gross = money(monthlyGross, "الراتب الإجمالي");
  const ins = employeeInsurance(gross, declaredWage);
  const exemption = money(exemptionAnnual, "الإعفاء السنوي", { max: 1000000 });
  const band = money(exemptBandAnnual, "الشريحة المعفاة", { max: 1000000 });
  const taxable = Math.max(0, Math.round((gross - ins.amount) * 12 - exemption - band));
  return { taxable, insuranceMonthly: ins.amount, insuranceBase: ins.base };
}

// Marginal brackets per Law 7/2024; above EGP 1.2M the whole taxable income is taxed at 27.5%.
export function taxFromTaxable(taxable) {
  const t = money(taxable, "الدخل الخاضع", { max: 100000000 });
  if (t > TOP_FLAT_THRESHOLD) {
    return { bands: [{ from: 0, to: null, rate: TOP_FLAT_RATE, tax: Math.round(t * TOP_FLAT_RATE) }], total: Math.round(t * TOP_FLAT_RATE), flatRule: true };
  }
  const bands = [];
  let prev = 0;
  let total = 0;
  for (const b of BRACKETS) {
    if (t <= prev) break;
    const slice = Math.min(t, b.upTo) - prev;
    const tax = Math.round(slice * b.rate);
    if (slice > 0) bands.push({ from: prev, to: Math.min(t, b.upTo), rate: b.rate, tax });
    total += tax;
    prev = b.upTo;
  }
  return { bands, total, flatRule: false };
}

export function netPay({ monthlyGross, declaredWage = null, exemptionAnnual = 20000, exemptBandAnnual = 40000, otherDeductionsMonthly = 0 }) {
  const gross = money(monthlyGross, "الراتب الإجمالي");
  const others = money(otherDeductionsMonthly, "خصومات أخرى", { max: 10000000 });
  const { taxable, insuranceMonthly, insuranceBase } = annualTaxable(gross, declaredWage, exemptionAnnual, exemptBandAnnual);
  const { bands, total: taxAnnual, flatRule } = taxFromTaxable(taxable);
  const taxMonthly = Math.round(taxAnnual / 12);
  const net = Math.round(gross - insuranceMonthly - taxMonthly - others);
  const warnings = [];
  if (flatRule) warnings.push("الدخل الخاضع تجاوز 1.2 مليون جنيه سنويًا؛ طُبّقت قاعدة المعدل الموحد 27.5% على كامل الدخل. القاعدة النهائية للأجور المرتفعة قد تختلف — راجع مصلحة الضرائب.");
  warnings.push("تعديلات 2026 (المصري اليوم) رفعت حد الإعفاء الضريبي إلى 60 ألف جنيه من مارس 2026؛ إن كان القانون نافذًا بالكامل اضبط الشريحة المعفاة والإعفاء الشخصي بما يتوافق (مثلًا 40 ألف + 20 ألف أو غير ذلك). هذه أداة تقديرية.");
  return { gross, insuranceBase, insuranceMonthly, taxable, taxAnnual, taxMonthly, net, others, bands, warnings, flatRule };
}

// ساعتي — الحد الأدنى لسعر الساعة للعمل الحر من هدف الدخول والتكاليف والساعات القابلة للفوترة.
// المعادلة المعتمدة في حاسبات الأجرة الحرّة: السعر = (هدف الدخول + المصاريف) ÷ (أسابيع العمل × ساعات الفوترة)،
// مع هامش أمان لأن جزءًا كبيرًا من وقت العمل الحر غير قابل للفوترة، وتوصية بهامش 10-20٪.
// المصادر (اطلعت عليها 2026-12-21):
// - calculatorlib.com/freelance-hourly-rate-calculator — السعر = (الهدف + المصاريف) ÷ (الأسابيع × ساعات الفوترة).
// - kalberry.com/en/us/freelancer-rate-calculator — ساعات الفوترة الواقعية 25-30 أسبوعيًا، وهامش 10-20٪.
// - contractrates.fyi/incomecalculator — التحويل من هدف سنوي إلى سعر ساعة بالأسابيع الفعلية.
// الناتج إجمالي قبل ضرائبك الشخصية؛ ولكل بلد نظام ضريبي مختلف.

function num(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new RangeError(label + ": رقم لا يقل عن صفر.");
  return n;
}

export function hourlyRate({ targetMonthly, monthlyCosts = 0, weeksPerYear, hoursPerWeek, bufferPct = 15 }) {
  const t = num(targetMonthly, "هدف الدخول الشهري"), c = num(monthlyCosts, "المصاريف الشهرية");
  const w = num(weeksPerYear, "أسابيع العمل سنويًا"), h = num(hoursPerWeek, "ساعات الفوترة أسبوعيًا");
  const b = num(bufferPct, "هامش الأمان");
  if (w <= 0 || w > 52) throw new RangeError("أسابيع العمل: بين 1 و52.");
  if (h <= 0 || h > 80) throw new RangeError("ساعات الفوترة: بين 1 و80.");
  const billableHours = w * h;
  const annualNeed = (t + c) * 12 * (1 + b / 100);
  const rate = Math.ceil((annualNeed / billableHours) * 4) / 4;
  return { billableHours, annualNeed: Math.round(annualNeed * 100) / 100, rate, advisory: h > 30 ? "ساعات فوترة أعلى من 30 أسبوعيًا غير واقعية لمعظم المستقلين (المصدر: kalberry). أعد الحساب برقم أقل." : null };
}

export function monthlyIncomeAt({ rate, weeksPerYear, hoursPerWeek }) {
  const r = num(rate, "سعر الساعة");
  const m = hourlyRate({ targetMonthly: 0, monthlyCosts: 0, weeksPerYear, hoursPerWeek, bufferPct: 0 });
  return Math.round(((r * m.billableHours) / 12) * 100) / 100;
}

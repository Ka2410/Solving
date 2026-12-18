// استحقاقي — حاسبة مكافأة نهاية الخدمة وفق قانون العمل المصري.
// المصدر: قانون العمل رقم 14 لسنة 2025 (نُشر في الجريدة الرسمية 3 مايو 2025، سارٍ من 1 سبتمبر 2025)،
// الذي حافظ على قاعدة مكافأة نهاية الخدمة: نصف أجر شهري عن كل سنة من السنوات الخمس الأولى،
// وأجر شهر كامل عن كل سنة تالية، وبالتناسب عن كسور السنة — على أساس آخر أجر.
// المصادر المؤرخة: alnaharegypt.com/1145784، dostor.org/5192288، nidhamhr.com/blog/end-of-service-calculator-egypt.

export const LAW_14_2025 = {
  effectiveFrom: "2025-09-01",
  firstYears: 5,
  rateFirst: 0.5,
  rateAfter: 1.0,
};

function toLatinDigits(s) {
  return String(s ?? "").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

function num(v, label, min) {
  if (v === null || v === undefined || (typeof v === "string" && v.trim() === "")) throw new RangeError(label);
  const n = Number(toLatinDigits(v).trim());
  if (!Number.isFinite(n) || n < min) throw new RangeError(label);
  return n;
}

// عدد "أشهر الأجر" المستحقة عن سنوات الخدمة (تُقبل الكسور بالسنوات).
export function gratuityMonths(years) {
  const y = num(years, "سنوات الخدمة: أكبر من صفر.", 0.0001);
  const first = Math.min(y, LAW_14_2025.firstYears);
  const rest = Math.max(0, y - LAW_14_2025.firstYears);
  return first * LAW_14_2025.rateFirst + rest * LAW_14_2025.rateAfter;
}

export function gratuityAmount(lastMonthlyWage, years) {
  const wage = num(lastMonthlyWage, "آخر أجر شهري: أكبر من صفر.", 0.0001);
  return wage * gratuityMonths(years);
}

// تفصيل الحساب على مرحلتي القانون.
export function breakdown(lastMonthlyWage, years) {
  const wage = num(lastMonthlyWage, "آخر أجر شهري: أكبر من صفر.", 0.0001);
  const y = num(years, "سنوات الخدمة: أكبر من صفر.", 0.0001);
  const first = Math.min(y, LAW_14_2025.firstYears);
  const rest = Math.max(0, y - LAW_14_2025.firstYears);
  return {
    firstPhase: { years: first, ratePerYear: LAW_14_2025.rateFirst, amount: wage * first * LAW_14_2025.rateFirst },
    secondPhase: { years: rest, ratePerYear: LAW_14_2025.rateAfter, amount: wage * rest * LAW_14_2025.rateAfter },
    total: gratuityAmount(wage, y),
  };
}

// حالات الاستحقاق كما تُحددها المقالات القانونية المنشورة — معلوماتية لا استشارة قانونية.
export const ELIGIBILITY_NOTES = [
  "يُستحق التحسب لحالات: إنهاء صاحب العمل للعقد، وانتهاء مدة العقد المحدد، والاستقالة في الحالات التي يعود فيها العامل لظروف يعمل بها صاحب العمل، والوفاة.",
  "قد يُحرم العامل من المكافأة في حالات محددة كالتخريب أو الاشتراك في إضراب غير مشروع، ويثبت السبب أمام الجهات المختصة.",
  "تُحسب على أساس آخر أجر شهري، وتُصرف مستحقات التأمينات (المعاش أو التعويض) من الهيئة القومية للتأمين الاجتماعي على حدة.",
];

export function eligibilitySummary() {
  return "هذه الأداة تعرض قاعدة الحساب فقط وتُميّزها عن مستحقات التأمينات؛ قرار الاستحقاق النهائي للقانون وجهاته المختصة.";
}
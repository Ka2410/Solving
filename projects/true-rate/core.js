export function computeRate(input) {
  if (!input || typeof input !== "object") throw new TypeError("البيانات غير صالحة.");
  const num = (v, label, { min = 0, integer = false } = {}) => {
    const n = typeof v === "number" ? v : Number(String(v ?? "").trim());
    if (!Number.isFinite(n) || n < min) throw new RangeError(label + " قيمة غير صالحة.");
    if (integer && !Number.isInteger(n)) throw new RangeError(label + " يجب أن يكون عددًا صحيحًا.");
    return n;
  };
  const fee = num(input.fee, "أتعاب المشروع", { min: 1 });
  const billable = num(input.billableHours, "الساعات القابلة للفوترة", { min: 0.5 });
  const hidden = num(input.hiddenHours, "الساعات المخفية");
  const expenses = num(input.expenses, "المصروفات");
  const target = num(input.targetIncome, "الدخل المستهدف");
  const days = num(input.workingDays, "أيام العمل", { min: 1, integer: true });
  const hoursDay = num(input.hoursPerDay, "ساعات العمل اليومية", { min: 1 });
  if (days > 31) throw new RangeError("أيام العمل لا يمكن أن تتجاوز 31.");
  if (hoursDay > 16) throw new RangeError("ساعات العمل اليومية لا يمكن أن تتجاوز 16.");
  const totalHours = billable + hidden;
  if (totalHours <= 0) throw new RangeError("مجموع الساعات يجب أن يكون أكبر من صفر.");
  // الأجر الفعلي: التعابير ÷ كل الساعات التي كلفها المشروع (فواترة + مخفية)
  const effectiveRate = fee / totalHours;
  // الأجر الظاهر: لو حسبت الفواترة فقط (كما تفعل معظم الأدوات)
  const nominalRate = fee / billable;
  // الأرضية الدنيا: (دخل مستهدف + مصروفات) ÷ الطاقة الشهرية الكلية بالساعات
  const monthlyCapacity = days * hoursDay;
  const floorRate = (target + expenses) / monthlyCapacity;
  const gapPerHour = effectiveRate - floorRate;
  const feeToMeetFloor = floorRate * totalHours;
  return {
    effectiveRate: Math.round(effectiveRate * 100) / 100,
    nominalRate: Math.round(nominalRate * 100) / 100,
    floorRate: Math.round(floorRate * 100) / 100,
    gapPerHour: Math.round(gapPerHour * 100) / 100,
    gapPia: Math.round(gapPerHour * 100),
    totalHours,
    hiddenHours: hidden,
    billableHours: billable,
    monthlyCapacity,
    feeToMeetFloor: Math.round(feeToMeetFloor * 100),
    meetsFloor: effectiveRate >= floorRate,
    hiddenShare: Math.round((hidden / totalHours) * 100),
  };
}

export function formatEGP(pia, locale = "ar-EG", fractionDigits = 2) {
  if (!Number.isFinite(pia)) throw new TypeError("المبلغ غير صالح.");
  return new Intl.NumberFormat(locale, { style: "currency", currency: "EGP", minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits }).format(pia / 100);
}

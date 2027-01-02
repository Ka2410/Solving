// نقطة الطلب — احسب نقطة إعادة الطلب ومخزون الأمان لمحلّك (محليًا).
// الطريقة الأولى (المتوسط-الأقصى): مخزون الأمان = (أقصى طلب يومي × أقصى مدة توريد) − (متوسط الطلب × متوسط المدة).
// الطريقة الثانية (مستوى الخدمة z): مخزون الأمان = z × sqrt(L×σd² + d²×σL²).
// المصادر (اطلعت عليها 2026-12-20): inflowinventory.com (ROP = متوسط الطلب اليومي × مدة التوريد + مخزون الأمان)، spscommerce.com (طريقة المتوسط-الأقصى)، gainsystems.com.

export function positive(v, label) {
  if (v === null || v === undefined || (typeof v === "string" && !v.trim())) throw new RangeError(label + ": أدخل رقمًا.");
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new RangeError(label + ": رقم غير سالب.");
  return n;
}

export function safetyAvgMax({ avgDaily, avgLead, maxDaily, maxLead }) {
  const d = positive(avgDaily, "متوسط الطلب اليومي");
  const l = positive(avgLead, "متوسط مدة التوريد");
  const dmax = positive(maxDaily, "أقصى طلب يومي");
  const lmax = positive(maxLead, "أقصى مدة توريد");
  if (dmax < d || lmax < l) throw new RangeError("القيمة القصوى لا يمكن أن تقل عن المتوسط المقابل.");
  const safety = Math.max(0, dmax * lmax - d * l);
  if (!Number.isFinite(safety) || !Number.isFinite((d * l + safety) * 100)) throw new RangeError("القيم كبيرة جدًا للحساب.");
  return { safety: Math.round(safety * 100) / 100, rop: Math.round((d * l + safety) * 100) / 100 };
}

export function safetyServiceLevel({ avgDaily, leadDays, sigmaDaily, sigmaLead, z }) {
  const d = positive(avgDaily, "متوسط الطلب اليومي");
  const L = positive(leadDays, "مدة التوريد");
  const sd = positive(sigmaDaily, "الانحراف المعياري للطلب");
  const sl = positive(sigmaLead, "الانحراف المعياري للتوريد");
  z = positive(z, "قيمة z");
  if (!(z >= 0 && z <= 4)) throw new RangeError("قيمة z بين 0 و4 (1.65 ≈ 95%، 2.33 ≈ 99%).");
  const safety = z * Math.sqrt(L * sd * sd + d * d * sl * sl);
  if (!Number.isFinite(safety) || !Number.isFinite((d * L + safety) * 100)) throw new RangeError("القيم كبيرة جدًا للحساب.");
  return { safety: Math.round(safety * 100) / 100, rop: Math.round((d * L + safety) * 100) / 100 };
}

export function daysOfCover(rop, avgDaily) {
  const r = positive(rop, "نقطة الطلب");
  const d = positive(avgDaily, "متوسط الطلب اليومي");
  if (d === 0) throw new RangeError("متوسط الطلب اليومي يجب أن يكون أكبر من صفر لهذا الحساب.");
  const days = (r / d) * 100;
  if (!Number.isFinite(days)) throw new RangeError("القيم كبيرة جدًا للحساب.");
  return Math.round(days) / 100;
}

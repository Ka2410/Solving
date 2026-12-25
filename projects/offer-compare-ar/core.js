// قارن عرضين — تحويل عرضي عمل إلى قيمة سنوية قابلة للمقارنة (معزول عن الواجهة).
// المنهجية (اطلاع 2026-12-25):
// - استطلاع Robert Half: نحو 6 من كل 10 باحثي عمل تلقوا عرضين أو أكثر في وقت واحد،
//   والدلاء المهنية توصي بتحويل كل مكون إلى رقم سنوي قبل المقارنة
//   (roberthalf.com — Multiple Job Offers; frontlinesourcegroup.com 2026).
// - كل مكون (أساسي، بدلات، مكافأة، تأمين، إجازات، تنقل، عمل عن بُعد) يتحول لقيمة سنوية.

const NON_NEG = (v, label) => {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new RangeError(label + " عدد غير سالب.");
  return n;
};

export const OFFER_FIELDS = [
  ["monthlyBase", "الراتب الشهري الأساسي"],
  ["monthlyHousing", "بدل سكن شهري"],
  ["monthlyTransport", "بدل انتقال شهري"],
  ["monthlyOther", "بدلات أخرى شهرية"],
  ["annualBonusPercent", "المكافأة السنوية ٪ من الأساسي"],
  ["medicalAnnual", "قيمة التأمين الطبي سنويًا"],
  ["paidLeaveDays", "أيام إجازة مدفوعة سنويًا"],
  ["daysPerWeek", "أيام العمل أسبوعيًا"],
  ["remoteDaysPerMonth", "أيام العمل عن بُعد شهريًا"],
  ["dailyCommuteCost", "كلفة التنقل اليومية"],
];

export function normalizeOffer(input, label = "العرض") {
  if (!input || typeof input !== "object") throw new TypeError(label + " غير صالح.");
  const o = { ...input, label: String(input.label || label) };
  for (const [field, name] of OFFER_FIELDS) o[field] = NON_NEG(o[field] ?? 0, name);
  if (o.annualBonusPercent > 200) throw new RangeError("المكافأة السنوية حتى 200٪.");
  if (o.paidLeaveDays > 365) throw new RangeError("أيام الإجازة حتى 365.");
  if (!o.daysPerWeek) o.daysPerWeek = 5; // الأسبوع العمل القياسي عند غياب الحقل
  if (o.daysPerWeek < 1 || o.daysPerWeek > 7) throw new RangeError("أيام العمل الأسبوعية بين 1 و7.");
  if (o.remoteDaysPerMonth > 31) throw new RangeError("أيام العمل عن بُعد حتى 31 يومًا في الشهر.");
  if (o.remoteDaysPerMonth / 30 > o.daysPerWeek / 7) {
    throw new RangeError("أيام العمل عن بُعد لا يمكن أن تتجاوز أيام العمل أصلًا.");
  }
  return o;
}

export function annualCash(o) {
  const monthly = o.monthlyBase + o.monthlyHousing + o.monthlyTransport + o.monthlyOther;
  const bonus = o.monthlyBase * 12 * (o.annualBonusPercent / 100);
  return Math.round(monthly * 12 + bonus);
}

// أيام العمل الفعلية في السنة (52 أسبوعًا ناقص الإجازات المدفوعة).
export function workDaysPerYear(o) {
  return Math.max(1, Math.round(52 * o.daysPerWeek - o.paidLeaveDays));
}

// التوفير السنوي من أيام العمل عن بُعد (تنقل لا يُنفَق: أيام الشهر × 12 × كلفة اليوم).
export function remoteSavings(o) {
  return Math.round(o.remoteDaysPerMonth * 12 * o.dailyCommuteCost);
}

export function annualValue(o) {
  const cash = annualCash(o);
  const remote = remoteSavings(o);
  const total = cash + o.medicalAnnual + remote;
  return {
    cash,
    bonus: Math.round(o.monthlyBase * 12 * (o.annualBonusPercent / 100)),
    medical: Math.round(o.medicalAnnual),
    remote,
    total: Math.round(total),
    workDays: workDaysPerYear(o),
    perWorkDay: Math.round(total / workDaysPerYear(o)),
  };
}

export function compare(offerA, offerB) {
  const a = normalizeOffer(offerA, "العرض الأول");
  const b = normalizeOffer(offerB, "العرض الثاني");
  const va = annualValue(a);
  const vb = annualValue(b);
  const rows = [
    { name: "النقد السنوي (أساسي + بدلات + مكافأة)", a: va.cash, b: vb.cash },
    { name: "منها المكافأة السنوية", a: va.bonus, b: vb.bonus },
    { name: "قيمة التأمين الطبي سنويًا", a: va.medical, b: vb.medical },
    { name: "توفير التنقل في أيام العمل عن بُعد", a: va.remote, b: vb.remote },
    { name: "القيمة السنوية الإجمالية", a: va.total, b: vb.total, best: true },
    { name: "أيام العمل في السنة", a: va.workDays, b: vb.workDays },
    { name: "القيمة لكل يوم عمل", a: va.perWorkDay, b: vb.perWorkDay },
  ];
  return {
    a: { label: a.label, ...va },
    b: { label: b.label, ...vb },
    rows,
    winner: va.total === vb.total ? null : (va.total > vb.total ? "a" : "b"),
    totalDiff: Math.abs(va.total - vb.total),
  };
}

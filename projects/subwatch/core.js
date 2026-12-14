export function monthlyEquivalent(sub) {
  if (!sub || typeof sub !== "object") throw new TypeError("الاشتراك غير صالح.");
  const name = String(sub.name ?? "").trim();
  if (name.length === 0) throw new TypeError("اسم الاشتراك مطلوب.");
  const amount = typeof sub.amount === "number" ? sub.amount : Number(String(sub.amount ?? "").trim());
  if (!Number.isFinite(amount) || amount <= 0) throw new RangeError("المبلغ يجب أن يكون أكبر من صفر.");
  const cycle = sub.cycle;
  if (cycle !== "monthly" && cycle !== "annual") throw new TypeError("الدورة يجب أن تكون monthly أو annual.");
  const renewal = parseISO(sub.renewalDate);
  const amountPia = Math.round(amount * 100);
  const monthlyPia = cycle === "annual" ? Math.round(amountPia / 12) : amountPia;
  return { name, cycle, amountPia, monthlyPia, renewalDate: sub.renewalDate, trial: Boolean(sub.trial) };
}

export function parseISO(value, label = "التاريخ") {
  const s = String(value ?? "").trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) throw new TypeError(label + " يجب أن يكون بصيغة YYYY-MM-DD.");
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) throw new RangeError(label + " تاريخ غير موجود.");
  return date;
}

// أقرب تجديد قادم انطلاقًا من تاريخ التجديد المُدخل:
// شهري = نفس يوم الشهر، سنوي = نفس اليوم/الشهر من السنة.
// إن تجاوز اليوم عدد أيام الشهر يُثبَّت على آخر يوم (31 → 28/29 فبراير).
// اليوم نفسه يُعد تجديدًا.
export function nextRenewal(todayISO, renewalDateISO, cycle = "monthly") {
  const today = parseISO(todayISO, "اليوم");
  const renewal = parseISO(renewalDateISO, "تاريخ التجديد");
  if (cycle !== "monthly" && cycle !== "annual") throw new TypeError("الدورة يجب أن تكون monthly أو annual.");
  const attempts = cycle === "annual" ? 2 : 3;
  for (let i = 0; i < attempts; i++) {
    const yy = cycle === "annual" ? today.getUTCFullYear() + i : today.getUTCFullYear();
    const mm = cycle === "annual" ? renewal.getUTCMonth() : today.getUTCMonth() + i;
    const lastDay = new Date(Date.UTC(yy, mm + 1, 0)).getUTCDate();
    const day = Math.min(renewal.getUTCDate(), lastDay);
    const candidate = new Date(Date.UTC(yy, mm, day));
    if (candidate >= today) return candidate.toISOString().slice(0, 10);
  }
  throw new RangeError("تعذر إيجاد تجديد قادم.");
}

export function summarize({ today, subs }) {
  if (!Array.isArray(subs) || subs.length === 0) throw new RangeError("أضف اشتراكًا واحدًا على الأقل.");
  const clean = subs.map(monthlyEquivalent).map((sub) => {
    const next = nextRenewal(today, sub.renewalDate, sub.cycle);
    return { ...sub, renewalDate: next, daysUntilRenewal: Math.round((parseISO(next) - parseISO(today)) / 86400000) };
  });
  clean.sort((a, b) => a.daysUntilRenewal - b.daysUntilRenewal);
  const totalMonthlyPia = clean.reduce((sum, s) => sum + s.monthlyPia, 0);
  return {
    sorted: clean,
    upcoming: clean.filter((s) => s.daysUntilRenewal <= 60),
    totalMonthlyPia,
    totalAnnualPia: totalMonthlyPia * 12,
    activeCount: clean.filter((s) => !s.trial).length,
    trialCount: clean.filter((s) => s.trial).length,
  };
}

export function formatEGP(pia, locale = "ar-EG", fractionDigits = 2) {
  if (!Number.isFinite(pia)) throw new TypeError("المبلغ غير صالح.");
  return new Intl.NumberFormat(locale, { style: "currency", currency: "EGP", minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits }).format(pia / 100);
}

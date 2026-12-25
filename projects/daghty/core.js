// ضغطتي — منطق دفتر ضغط الدم المنزلي (معزول عن الواجهة).
// المنهجية (اطلاع 2026-12-25):
// - التصنيفات وفق دليل AHA المنشور: طبيعي (<120 و<80)، مرتفع (120-129 و<80)،
//   المرحلة الأولى (130-139 أو 80-89)، المرحلة الثانية (≥140 أو ≥90)، أزمة (≥180 و/أو ≥120).
//   المصدر: heart.org — Blood Pressure Readings & Monitoring.
// - بروتوكول القياس المنزلي (AHA): قياسان بفارق دقيقة، مرتين يوميًا (صباحًا قبل الدواء والطعام
//   وقبل النوم)، مع استبعاد يوم القياس الأول عند حساب المتوسط (Mayo Clinic / AHA log PDF).
// الأداة دفتر تسجيل فقط وليست تشخيصًا: التفسير والعلاج للطبيب.

export const CATEGORIES = {
  normal: "طبيعي",
  elevated: "مرتفع",
  stage1: "ارتفاع — المرحلة الأولى",
  stage2: "ارتفاع — المرحلة الثانية",
  crisis: "أزمة ضغط — استشر الرعاية العاجلة",
};

export function validateReading(r) {
  if (!r || typeof r !== "object") throw new TypeError("قياس غير صالح.");
  const sys = Number(r.sys), dia = Number(r.dia);
  if (!Number.isFinite(sys) || sys < 60 || sys > 260) throw new RangeError("الانقباضي بين 60 و260.");
  if (!Number.isFinite(dia) || dia < 30 || dia > 180) throw new RangeError("الانبساطي بين 30 و180.");
  if (dia >= sys) throw new RangeError("الانبساطي يجب أن يكون أقل من الانقباضي.");
  if (r.pulse != null && r.pulse !== "") {
    const p = Number(r.pulse);
    if (!Number.isFinite(p) || p < 25 || p > 250) throw new RangeError("النبض بين 25 و250 أو اتركه فارغًا.");
  }
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(String(r.at)) || Number.isNaN(new Date(r.at).getTime())) {
    throw new RangeError("وقت القياس بصيغة ISO.");
  }
  return { ...r, sys, dia, pulse: r.pulse === "" || r.pulse == null ? null : Number(r.pulse) };
}

export function category(sys, dia) {
  const s = Number(sys), d = Number(dia);
  if (!Number.isFinite(s) || !Number.isFinite(d)) throw new RangeError("قيم غير رقمية.");
  if (s >= 180 || d >= 120) return "crisis";
  if (s >= 140 || d >= 90) return "stage2";
  if (s >= 130 || d >= 80) return "stage1";
  if (s >= 120) return "elevated";
  return "normal";
}

export function isCrisis(sys, dia) {
  return category(sys, dia) === "crisis";
}

const dayKey = (iso) => String(iso).slice(0, 10);

// المتوسطات وفق بروتوكول AHA: تجميع حسب اليوم، واستبعاد اليوم الأول اختياريًا (يوم الإرشاد).
export function protocolAverages(readings, { discardFirstDay = true } = {}) {
  const list = [...(Array.isArray(readings) ? readings : [])].sort((a, b) => a.at.localeCompare(b.at));
  if (list.length === 0) return { days: 0, readings: 0, avgSys: null, avgDia: null };
  const byDay = new Map();
  for (const r of list) {
    if (!byDay.has(dayKey(r.at))) byDay.set(dayKey(r.at), []);
    byDay.get(dayKey(r.at)).push(r);
  }
  const days = [...byDay.keys()];
  const used = discardFirstDay && days.length > 1 ? days.slice(1) : days;
  let usedReadings = 0, sumSys = 0, sumDia = 0, sumDays = 0;
  const perDay = [];
  for (const d of used) {
    const arr = byDay.get(d);
    const dSys = arr.reduce((s, r) => s + r.sys, 0) / arr.length;
    const dDia = arr.reduce((s, r) => s + r.dia, 0) / arr.length;
    perDay.push({ day: d, avgSys: Math.round(dSys), avgDia: Math.round(dDia), n: arr.length });
    sumSys += dSys; sumDia += dDia; sumDays++; usedReadings += arr.length;
  }
  return {
    days: sumDays,
    readings: usedReadings,
    avgSys: sumDays ? Math.round(sumSys / sumDays) : null,
    avgDia: sumDays ? Math.round(sumDia / sumDays) : null,
    perDay,
  };
}

// مقارنة آخر 7 أيام بما قبلهما (بمتوسطات يومية) — وصف اتجاه لا توصية.
export function trend(readings, todayISO) {
  const today = dayKey(todayISO);
  const [y, m, d] = today.split("-").map(Number);
  const before = new Date(Date.UTC(y, m - 1, d));
  before.setUTCDate(before.getUTCDate() - 7);
  const cutoff = before.toISOString().slice(0, 10);
  const recent = protocolAverages(readings.filter((r) => dayKey(r.at) >= cutoff && dayKey(r.at) <= today));
  const older = protocolAverages(readings.filter((r) => dayKey(r.at) < cutoff));
  if (!recent.avgSys || !older.avgSys) return { direction: "insufficient", recent, older };
  const diff = recent.avgSys - older.avgSys;
  return {
    direction: diff >= 5 ? "up" : diff <= -5 ? "down" : "stable",
    diffSys: Math.round(diff),
    diffDia: Math.round(recent.avgDia - older.avgDia),
    recent, older,
  };
}

const CSV_HEADER = "at,sys,dia,pulse,note";
function cell(v) {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
export function toCSV(readings) {
  const rows = [CSV_HEADER];
  for (const r of Array.isArray(readings) ? readings : []) {
    validateReading(r);
    rows.push([cell(r.at), r.sys, r.dia, cell(r.pulse ?? ""), cell(r.note || "")].join(","));
  }
  return rows.join("\n");
}

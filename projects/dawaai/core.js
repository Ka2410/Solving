// دوائي — منطق الجدولة النقي (بلا DOM أو تخزين)
export const MAX_MEDS = 30;
export const MAX_DOSES_PER_DAY = 12;

export function parseTimes(text) {
  const parts = String(text ?? "").split(/[\s\u060C,;]+/).filter(Boolean);
  const seen = new Set();
  const out = [];
  for (const p of parts) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(p);
    if (!m) throw new TypeError("وقت غير صالح: " + p + " — الصيغة HH:MM.");
    const h = Number(m[1]);
    const min = Number(m[2]);
    if (h > 23 || min > 59) throw new RangeError("وقت خارج النطاق: " + p);
    const t = String(h).padStart(2, "0") + ":" + String(min).padStart(2, "0");
    if (!seen.has(t)) { seen.add(t); out.push(t); }
  }
  if (out.length === 0) throw new TypeError("أدخل وقت جرعة واحدًا على الأقل.");
  if (out.length > MAX_DOSES_PER_DAY) throw new RangeError("أقصى عدد جرعات في اليوم " + MAX_DOSES_PER_DAY + ".");
  return out.sort();
}

export function timesFromInterval(startTime, intervalHours, count) {
  const s = parseTimes(startTime);
  const n = Number(intervalHours);
  const c = Number(count);
  if (!Number.isInteger(n) || n < 1 || n > 24) throw new RangeError("الفاصل يجب أن يكون بين 1 و24 ساعة.");
  if (!Number.isInteger(c) || c < 1 || c > MAX_DOSES_PER_DAY) throw new RangeError("عدد الجرعات بين 1 و" + MAX_DOSES_PER_DAY + ".");
  const [h, min] = s[0].split(":").map(Number);
  const out = [];
  for (let i = 0; i < c; i++) {
    const total = (h * 60 + min + i * n * 60) % (24 * 60);
    out.push(String(Math.floor(total / 60)).padStart(2, "0") + ":" + String(total % 60).padStart(2, "0"));
  }
  return out.sort();
}

export function addMedication(meds, input) {
  const name = String(input?.name ?? "").trim().slice(0, 60);
  if (!name) throw new TypeError("اسم الدواء مطلوب.");
  const times = parseTimes(input?.times);
  const days = Number(input?.days ?? 0);
  if (!Number.isInteger(days) || days < 1 || days > 365) throw new RangeError("مدة العلاج من يوم إلى 365 يومًا.");
  const startDate = String(input?.startDate ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) throw new TypeError("تاريخ البدء بصيغة YYYY-MM-DD.");
  const med = {
    id: "m" + (meds.length + 1) + "-" + times.length + "-" + days,
    name, times, days, startDate,
    purpose: String(input?.purpose ?? "").trim().slice(0, 80),
  };
  const list = [...meds];
  if (list.length >= MAX_MEDS) throw new RangeError("أقصى عدد أدوية " + MAX_MEDS + ".");
  // إعادة توليد معرف فريد عند التعارض
  while (list.some(m => m.id === med.id)) med.id += "x";
  list.push(med);
  return list;
}

export function medEndDate(med) {
  const [y, mo, d] = med.startDate.split("-").map(Number);
  const end = new Date(Date.UTC(y, mo - 1, d));
  end.setUTCDate(end.getUTCDate() + med.days - 1);
  return end.toISOString().slice(0, 10);
}

export function isMedActive(med, dateStr) {
  return dateStr >= med.startDate && dateStr <= medEndDate(med);
}

// الجرعة التالية بعد الآن (بالدقائق منذ منتصف الليل) مع الالتفاف ليوم الغد
export function nextDose(times, nowMinutes) {
  const mins = times.map(t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; });
  for (const x of mins) if (x > nowMinutes) return { time: fmt(x), inMinutes: x - nowMinutes, tomorrow: false };
  const first = mins[0];
  return { time: fmt(first), inMinutes: 24 * 60 - nowMinutes + first, tomorrow: true };
}

function fmt(total) {
  return String(Math.floor(total / 60)).padStart(2, "0") + ":" + String(total % 60).padStart(2, "0");
}

export function buildDayPlan(meds, dateStr) {
  const plan = [];
  for (const med of meds) {
    if (!isMedActive(med, dateStr)) continue;
    for (const t of med.times) plan.push({ time: t, medId: med.id, name: med.name });
  }
  plan.sort((a, b) => a.time < b.time ? -1 : a.time > b.time ? 1 : a.name < b.name ? -1 : 1);
  return plan;
}

export function adherence(statuses) {
  // statuses: مصفوفة من "taken" | "skipped" | غير محددة
  const done = statuses.filter(s => s === "taken" || s === "skipped");
  const taken = statuses.filter(s => s === "taken");
  if (done.length === 0) return null;
  return Math.round((taken.length / done.length) * 100);
}

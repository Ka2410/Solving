// رضّاع — منطق سجل الرضاعة والحفاضات والنوم (معزول تمامًا عن الواجهة).
// المصادر (اطلعت عليها 2026-12-25):
// - Allina Health «Feed & Diaper Chart» (PDF): تتبّع كل رضعة (وقت/جانب/حجم) وكل حفاضة
//   مبللة أو متسخة خلال الأسبوع الأول، وقلة المبلّل عن المتوقع تستدعي سؤال طبيب الأطفال.
// - ALPPiBaby «Infant Feeding and Diaper Log» وNubo «First 12 Weeks»: الأطباء يسألون
//   عن أعداد الرضعات والحفاضات؛ القاعدة الإرشادية الشائعة: حفاض مبلل لكل يوم عمر حتى 6.
// هذه قواعد تعبئة السجل فقط، وليست تشخيصًا ولا بديلًا عن طبيب الأطفال.

export const ENTRY_TYPES = ["feed", "diaper", "sleep"];
export const FEED_METHODS = ["breast", "bottle"];
export const DIAPER_KINDS = ["wet", "dirty", "both"];

const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

export function isValidISO(value) {
  if (typeof value !== "string" || !ISO_RE.test(value)) return false;
  const d = new Date(value);
  return !Number.isNaN(d.getTime());
}

export function validateEntry(entry) {
  if (!entry || typeof entry !== "object") throw new TypeError("إدخال غير صالح.");
  if (!ENTRY_TYPES.includes(entry.type)) throw new RangeError("النوع يجب أن يكون feed أو diaper أو sleep.");
  if (!isValidISO(entry.at)) throw new RangeError("الوقت يجب أن يكون بصيغة تاريخ ISO.");
  if (entry.type === "feed") {
    if (!FEED_METHODS.includes(entry.method)) throw new RangeError("طريقة الرضاعة: breast أو bottle.");
    if (entry.method === "breast") {
      const m = Number(entry.minutes);
      if (!Number.isFinite(m) || m < 0 || m > 120) throw new RangeError("مدة الرضاعة الطبيعية بين 0 و120 دقيقة.");
    } else {
      const ml = Number(entry.ml);
      if (!Number.isFinite(ml) || ml < 0 || ml > 500) throw new RangeError("حجم الرضعة بين 0 و500 مليلتر.");
    }
  } else if (entry.type === "diaper") {
    if (!DIAPER_KINDS.includes(entry.kind)) throw new RangeError("حالة الحفاض: wet أو dirty أو both.");
  } else {
    const m = Number(entry.minutes);
    if (!Number.isFinite(m) || m <= 0 || m > 1440) throw new RangeError("مدة النوم بين 1 و1440 دقيقة.");
  }
  return { ...entry };
}

export function dayKey(iso) {
  if (!isValidISO(iso)) throw new RangeError("وقت غير صالح.");
  return String(iso).slice(0, 10);
}

export function summarizeDay(entries, dayISO) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dayISO)) throw new RangeError("صيغة اليوم يجب أن تكون YYYY-MM-DD.");
  const list = (Array.isArray(entries) ? entries : []).filter((e) => dayKey(e.at) === dayISO);
  const feeds = list.filter((e) => e.type === "feed");
  const diapers = list.filter((e) => e.type === "diaper");
  const sleeps = list.filter((e) => e.type === "sleep");
  return {
    feeds: feeds.length,
    breast: feeds.filter((f) => f.method === "breast").length,
    bottle: feeds.filter((f) => f.method === "bottle").length,
    totalMl: feeds.reduce((s, f) => s + (f.method === "bottle" ? Number(f.ml) : 0), 0),
    feedMinutes: feeds.reduce((s, f) => s + (f.method === "breast" ? Number(f.minutes) : 0), 0),
    wet: diapers.filter((d) => d.kind === "wet" || d.kind === "both").length,
    dirty: diapers.filter((d) => d.kind === "dirty" || d.kind === "both").length,
    sleepMinutes: sleeps.reduce((s, x) => s + Number(x.minutes), 0),
    longestSleep: sleeps.reduce((m, x) => Math.max(m, Number(x.minutes)), 0),
  };
}

// الحفاضات المبللة المتوقعة: عمر الطفل بالأيام + 1 حتى اليوم السادس، ثم 6 فأكثر.
// يوم الولادة نفسه (العمر 0) نحسب فيه 1 إرشاديًا.
export function expectedWetDiapers(birthISO, dayISO) {
  if (!isValidISO(birthISO)) throw new RangeError("تاريخ ميلاد غير صالح.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dayISO)) throw new RangeError("صيغة اليوم يجب أن تكون YYYY-MM-DD.");
  const birth = new Date(birthISO.slice(0, 10) + "T00:00");
  const day = new Date(dayISO + "T00:00");
  const ageDays = Math.floor((day - birth) / 86400000);
  if (ageDays < 0) throw new RangeError("اليوم قبل تاريخ الميلاد.");
  return ageDays >= 6 ? 6 : ageDays + 1;
}

export function minutesSinceLastFeed(entries, nowISO) {
  if (!isValidISO(nowISO)) throw new RangeError("وقت غير صالح.");
  const now = new Date(nowISO);
  const feeds = (Array.isArray(entries) ? entries : [])
    .filter((e) => e.type === "feed" && new Date(e.at) <= now)
    .sort((a, b) => new Date(b.at) - new Date(a.at));
  if (feeds.length === 0) return null;
  return Math.max(0, Math.round((now - new Date(feeds[0].at)) / 60000));
}

const CSV_HEADER = "type,at,method_or_kind,amount_minutes,note";
function csvCell(v) {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

export function toCSV(entries) {
  const rows = [CSV_HEADER];
  for (const e of Array.isArray(entries) ? entries : []) {
    validateEntry(e);
    const kind = e.type === "feed" ? e.method : e.type === "diaper" ? e.kind : "";
    const amount = e.type === "feed" ? (e.method === "breast" ? e.minutes : e.ml) : e.type === "sleep" ? e.minutes : "";
    rows.push([csvCell(e.type), csvCell(e.at), csvCell(kind), csvCell(amount), csvCell(e.note || "")].join(","));
  }
  return rows.join("\n");
}

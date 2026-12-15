export const STAGES = Object.freeze(["saved", "applied", "screening", "interview", "offer", "rejected", "ghosted"]);
export const STAGE_LABELS = Object.freeze({
  saved: "محفوظة",
  applied: "تم التقديم",
  screening: "فرز أولي",
  interview: "مقابلة",
  offer: "عرض",
  rejected: "رفض",
  ghosted: "لا رد",
});
const RESPONDED = new Set(["interview", "offer", "rejected"]);
const ACTIVE = new Set(["applied", "screening"]);

export function parseISODate(value, label = "التاريخ") {
  const s = String(value ?? "").trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) throw new TypeError(label + " يجب أن يكون بصيغة YYYY-MM-DD.");
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) throw new RangeError(label + " تاريخ غير موجود.");
  return date;
}

export function addApplication(list, { company, role, stage = "applied", appliedDate, notes = "" }) {
  if (!Array.isArray(list)) throw new TypeError("القائمة غير صالحة.");
  const name = String(company ?? "").trim().slice(0, 80);
  const title = String(role ?? "").trim().slice(0, 80);
  if (!name) throw new TypeError("اسم الشركة مطلوب.");
  if (!title) throw new TypeError("المسمى الوظيفي مطلوب.");
  const date = parseISODate(appliedDate, "تاريخ التقديم");
  if (!STAGES.includes(stage)) throw new TypeError("مرحلة غير معروفة.");
  const app = { id: "app-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7), company: name, role: title, stage, appliedDate: date.toISOString().slice(0, 10), lastUpdate: date.toISOString().slice(0, 10), notes: String(notes).slice(0, 500) };
  return [...list, app];
}

export function moveTo(list, id, stage, refDate) {
  if (!STAGES.includes(stage)) throw new TypeError("مرحلة غير معروفة.");
  const date = parseISODate(refDate, "تاريخ التحديث");
  const iso = date.toISOString().slice(0, 10);
  return list.map((a) => (a.id === id ? { ...a, stage, lastUpdate: iso } : a));
}

export function removeApplication(list, id) {
  return list.filter((a) => a.id !== id);
}

function daysBetween(aIso, bIso) {
  return Math.round((new Date(bIso).getTime() - new Date(aIso).getTime()) / 86400000);
}

// Pipeline statistics: counts, response and interview rates, average days to response.
export function stats(list, refDate) {
  if (!Array.isArray(list)) throw new TypeError("القائمة غير صالحة.");
  const ref = parseISODate(refDate, "تاريخ المرجع");
  const refIso = ref.toISOString().slice(0, 10);
  const counts = {};
  for (const s of STAGES) counts[s] = 0;
  for (const a of list) {
    if (counts[a.stage] === undefined) throw new TypeError("تطبيق بحالة تالفة: " + a.id);
    counts[a.stage] += 1;
  }
  const applied = counts.applied + counts.screening + counts.interview + counts.offer + counts.rejected + counts.ghosted;
  const responded = counts.interview + counts.offer + counts.rejected;
  const responseRate = applied === 0 ? 0 : Math.round((responded / applied) * 100);
  const interviewRate = applied === 0 ? 0 : Math.round(((counts.interview + counts.offer) / applied) * 100);
  const responseDays = list.filter((a) => RESPONDED.has(a.stage)).map((a) => daysBetween(a.appliedDate, a.lastUpdate)).filter((d) => d >= 0);
  const avgDaysToResponse = responseDays.length === 0 ? null : Math.round(responseDays.reduce((s, d) => s + d, 0) / responseDays.length);
  // Deterministic: carries company and staleness, never generated ids.
  const activeAges = list.filter((a) => ACTIVE.has(a.stage)).map((a) => ({ company: a.company, days: daysBetween(a.lastUpdate, refIso) }));
  return { counts, applied, responded, responseRate, interviewRate, avgDaysToResponse, activeAges, total: list.length };
}

// Active applications with no movement for at least "days" days: follow-up candidates.
export function followUps(list, refDate, days = 14) {
  if (!Number.isInteger(days) || days <= 0 || days > 365) throw new RangeError("عدد الأيام يجب أن يكون عددًا صحيحًا موجبًا.");
  const refIso = parseISODate(refDate, "تاريخ المرجع").toISOString().slice(0, 10);
  return list.filter((a) => ACTIVE.has(a.stage) && daysBetween(a.lastUpdate, refIso) >= days);
}

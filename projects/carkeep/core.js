// صيانتي — جدول صيانة السيارة الدورية بالكيلومتر والزمن (أيهما يصله أولًا).
// الفترات الافتراضية شائعة وليست رسمية: عدّلها وفق كتيّب مركبتك. "اليوم" يُمرَّر كوسيط.

export const CATALOG = Object.freeze([
  { id: "oil", name: "زيت المحرك والفلتر", everyKm: 10000, everyMonths: 6 },
  { id: "airfilter", name: "فلتر الهواء", everyKm: 20000, everyMonths: 12 },
  { id: "brakefluid", name: "زيت الفرامل", everyKm: 40000, everyMonths: 24 },
  { id: "coolant", name: "سائل التبريد", everyKm: 40000, everyMonths: 24 },
  { id: "tires", name: "تدوير/فحص الإطارات", everyKm: 10000, everyMonths: 6 },
  { id: "brakes", name: "فحص الفحمات والصيّاقات", everyKm: 20000, everyMonths: 12 },
  { id: "battery", name: "فحص البطارية", everyKm: 0, everyMonths: 12 },
  { id: "wipers", name: "مساحات الزجاج", everyKm: 0, everyMonths: 12 },
  { id: "plugs", name: "بواجي الإشعال", everyKm: 30000, everyMonths: 24 },
  { id: "transfluid", name: "زيت الفتيس", everyKm: 60000, everyMonths: 36 },
]);

const SOON_KM = 1000;
const SOON_DAYS = 30;

function num(v, label, { min, max }) {
  const n = typeof v === "number" ? v : Number(String(v ?? "").trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)));
  if (!Number.isFinite(n) || n < min || n > max) throw new RangeError(`${label} بين ${min} و ${max}.`);
  return n;
}

export function addMonthsIso(iso, months) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
  if (!m) throw new RangeError("التاريخ بصيغة YYYY-MM-DD.");
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const total = y * 12 + (mo - 1) + months;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  const lastDay = new Date(Date.UTC(ny, nm, 0, 12)).getUTCDate();
  const nd = Math.min(d, lastDay);
  const pad = (x) => String(x).padStart(2, "0");
  return `${ny}-${pad(nm)}-${pad(nd)}`;
}

/**
 * حساب حالة كل خدمة:
 * odometer: قراءة العداد الحالية، today: تاريخ اليوم ISO،
 * services: [{id, lastKm, lastDate, everyKm, everyMonths}] (فترات قابلة للتعديل).
 * dueBy = أول ما يصله: الكيلومتر أو الزمن. الحالة: overdue / due-soon / ok.
 */
function isValidIso(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s ?? ""))) return false;
  const [y, m, d] = String(s).split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function computeStatuses({ odometer, today, services }) {
  const odo = num(odometer, "قراءة العداد", { min: 0, max: 2000000 });
  if (!isValidIso(today)) throw new RangeError("تاريخ اليوم بصيغة YYYY-MM-DD صحيحة (مثل 2026-12-16).");
  if (!Array.isArray(services) || services.length === 0) throw new RangeError("أضف خدمة واحدة على الأقل.");
  return services.map((s) => {
    const everyKm = num(s.everyKm ?? 0, "فترة الكيلومتر", { min: 0, max: 200000 });
    const everyMonths = num(s.everyMonths ?? 0, "الفترة الزمنية", { min: 0, max: 120 });
    if (everyKm === 0 && everyMonths === 0) throw new RangeError("كل خدمة تحتاج فترة كيلومتر أو فترة زمنية (أو كليهما).");
    const lastKm = num(s.lastKm ?? 0, "عداد آخر صيانة", { min: 0, max: 2000000 });
    const lastDate = isValidIso(s.lastDate) ? s.lastDate : null;
    if (lastKm > odo) throw new RangeError(`عداد آخر صيانة لـ«${s.name}» أكبر من قراءة العداد الحالية.`);
    let byKm = null;
    if (everyKm > 0) {
      const nextKm = lastKm + everyKm;
      byKm = { nextKm, kmLeft: nextKm - odo };
    }
    let byTime = null;
    if (everyMonths > 0 && lastDate) {
      const nextDate = addMonthsIso(lastDate, everyMonths);
      const daysLeft = Math.round((Date.parse(nextDate + "T00:00:00Z") - Date.parse(today + "T00:00:00Z")) / 86400000);
      byTime = { nextDate, daysLeft };
    }
    let status = "ok";
    if ((byKm && byKm.kmLeft <= 0) || (byTime && byTime.daysLeft <= 0)) status = "overdue";
    else if ((byKm && byKm.kmLeft <= SOON_KM) || (byTime && byTime.daysLeft <= SOON_DAYS)) status = "due-soon";
    return {
      id: s.id, name: String(s.name ?? s.id).slice(0, 60),
      everyKm, everyMonths, lastKm, lastDate,
      byKm, byTime, status,
    };
  });
}

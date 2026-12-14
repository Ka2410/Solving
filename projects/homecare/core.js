export const CLIMATES = Object.freeze(["temperate", "coastal", "desert"]);

export const TASKS = Object.freeze([
  Object.freeze({ id: "ac-filter", name: "تنظيف/تغيير فلتر التكييف", months: 3, adjust: { desert: -1 }, note: "الغبار يخنق الفلتر أسرع في المناطق الصحراوية." }),
  Object.freeze({ id: "ac-service", name: "صيانة وحدات التكييف السنوية", months: 12, adjust: {}, note: "فني مختص: شحن فريون وتنظيف المبادلات." }),
  Object.freeze({ id: "water-heater", name: "غسيل السخان وإزالة الترسبات", months: 12, adjust: { coastal: -3 }, note: "المياه العالبة العسرة تسرّع الترسبات." }),
  Object.freeze({ id: "water-tank", name: "تنظيف وتعقيم خزان المياه", months: 6, adjust: {}, note: "شركة معتمدة مع شهادة تعقيم." }),
  Object.freeze({ id: "drains", name: "تنظيف المصارف وتمطيط الصرف", months: 6, adjust: {}, note: "وقاية من انسداد مفاجئ في أسوأ وقت." }),
  Object.freeze({ id: "roof", name: "فحص السطح والعزل المائي", months: 12, adjust: { coastal: -6 }, note: "قبل موسم الأمطار؛ الرطوبة الساحلية تسرّع تآكل العزل." }),
  Object.freeze({ id: "seals", name: "فحص جوانات الأبواب والشبابيك", months: 12, adjust: { desert: -6 }, note: "العزل يقلل الغبار وفاتورة التكييف." }),
  Object.freeze({ id: "detector", name: "تبديل بطارية كاشف الدخان/الغاز", months: 6, adjust: {}, note: "اختبار زر الاختبار بعد التبديل." }),
  Object.freeze({ id: "extinguisher", name: "فحص طفاية الحريق", months: 12, adjust: {}, note: "تحقق من مؤشر الضغط وتاريخ الصلاحية." }),
  Object.freeze({ id: "pump", name: "فحص موتور المياه/الطلمبة", months: 6, adjust: {}, note: "فحص الأوتوماتيك وقفل الضغط." }),
  Object.freeze({ id: "electrical", name: "فحص لوحة الكهرباء والقواطع", months: 24, adjust: {}, note: "كهربائي مختص: إحكام التوصيلات وقياس الحمل." }),
  Object.freeze({ id: "paint", name: "فحص الدهانات والتشققات الخارجية", months: 24, adjust: { coastal: -12 }, note: "تشققات مبكرة أرخص بكثير من ترميم رطب." }),
]);

export function parseISODate(value, label = "التاريخ") {
  const s = String(value ?? "").trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) throw new TypeError(label + " يجب أن يكون بصيغة YYYY-MM-DD.");
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) throw new RangeError(label + " تاريخ غير موجود.");
  return date;
}

export function addMonths(date, months) {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth();
  const d = date.getUTCDate();
  const target = new Date(Date.UTC(y, m + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, lastDay));
  return target;
}

export function effectiveInterval(task, climate) {
  if (!CLIMATES.includes(climate)) throw new TypeError("مناخ غير معروف.");
  if (!task || typeof task.months !== "number" || task.months < 1) throw new TypeError("المهمة غير صالحة.");
  const delta = Number(task.adjust?.[climate] ?? 0);
  return Math.max(1, task.months + delta);
}

export function buildSchedule({ climate, asOf, lastDone }) {
  if (!CLIMATES.includes(climate)) throw new TypeError("مناخ غير معروف.");
  const today = parseISODate(asOf, "تاريخ اليوم");
  if (!lastDone || typeof lastDone !== "object") throw new TypeError("آخر صيانة يجب أن تكون كائن تواريخ.");
  const knownIds = new Set(TASKS.map(t => t.id));
  for (const key of Object.keys(lastDone)) {
    if (!knownIds.has(key)) throw new TypeError("مهمة غير معروفة في آخر صيانة: " + key);
  }
  const rows = TASKS.map(task => {
    const interval = effectiveInterval(task, climate);
    const raw = lastDone[task.id];
    if (!raw) {
      return { id: task.id, name: task.name, note: task.note, interval, last: null, nextDue: null, status: "unknown", overdueDays: null };
    }
    const last = parseISODate(raw, "آخر صيانة «" + task.name + "»");
    if (last.getTime() > today.getTime()) throw new RangeError("تاريخ آخر صيانة «" + task.name + "» في المستقبل.");
    const nextDue = addMonths(last, interval);
    const overdueDays = Math.round((today.getTime() - nextDue.getTime()) / 86400000);
    const status = overdueDays > 0 ? "overdue" : overdueDays >= -30 ? "soon" : "ok";
    return { id: task.id, name: task.name, note: task.note, interval, last: raw, nextDue: nextDue.toISOString().slice(0, 10), status, overdueDays };
  });
  const order = { overdue: 0, unknown: 1, soon: 2, ok: 3 };
  rows.sort((a, b) => order[a.status] - order[b.status] || (a.overdueDays ?? 9999) * -1 - (b.overdueDays ?? 9999) * -1);
  const summary = { overdue: 0, unknown: 0, soon: 0, ok: 0 };
  for (const r of rows) summary[r.status] += 1;
  return { rows, summary, asOf: today.toISOString().slice(0, 10), climate };
}

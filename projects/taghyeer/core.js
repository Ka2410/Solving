// تغييرها — منطق مواعيد الاستبدال (نقي)
// الفترات من مصادرها المشار إليها في README؛ التعديل اليدوي متاح لكل عنصر
export const ITEMS = Object.freeze([
  { id: "toothbrush", name: "فرشاة أسنان (يدوية أو رأس كهربائي)", days: 105, sourceNote: "ADA: كل 3-4 شهور أو بعد المرض" },
  { id: "sponge", name: "إسفنجة المطبخ", days: 14, sourceNote: "NSF: من أكثر الأماكن تلوثًا في البيت — استبدل أو عقم أسبوعيًا" },
  { id: "razor", name: "شفرة الحلاقة", days: 10, sourceNote: "توجيه عام: 5-10 استخدامات؛ البليّة تسبب جروحًا" },
  { id: "loofah", name: "ليفة استحمام طبيعية", days: 28, sourceNote: "توجيه عام: 3-4 أسابيع للطبيعية" },
  { id: "water-filter", name: "فلتر مياه (خرطوشة)", days: 183, sourceNote: "دلائل الشركات: نحو 6 شهور حسب الاستخدام" },
  { id: "towel", name: "منشفة الحمام (غسيل)", days: 7, sourceNote: "توجيه عام: كل 3-5 استخدامات" },
]);

export const MAX_ITEMS = 30;

export function typeById(id) {
  const t = ITEMS.find(x => x.id === id);
  if (!t) throw new TypeError("عنصر غير معروف: " + id);
  return t;
}

export function addDays(dateISO, days) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateISO));
  if (!m) throw new TypeError("التاريخ بصيغة YYYY-MM-DD.");
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  d.setUTCDate(d.getUTCDate() + Number(days));
  return d.toISOString().slice(0, 10);
}

export function validateEntry(input) {
  const type = typeById(input?.typeId);
  const lastDone = String(input?.lastDone ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(lastDone)) throw new TypeError("تاريخ آخر استبدال بصيغة YYYY-MM-DD.");
  let days = type.days;
  if (input?.customDays !== undefined && input?.customDays !== null && input?.customDays !== "") {
    days = Number(input.customDays);
    if (!Number.isInteger(days) || days < 1 || days > 3650) throw new RangeError("الفترة المخصصة بين 1 و3650 يومًا.");
  }
  return { typeId: type.id, name: type.name, lastDone, days, sourceNote: type.sourceNote };
}

export function addEntry(entries, input) {
  if (!Array.isArray(entries)) throw new TypeError("قائمة غير صالحة.");
  if (entries.length >= MAX_ITEMS) throw new RangeError("أقصى عدد متتبعات " + MAX_ITEMS + ".");
  if (entries.some(e => e.typeId === input?.typeId)) throw new TypeError("العنصر مضاف بالفعل. استخدم «تم اليوم» لتجديده.");
  const entry = validateEntry(input);
  return [...entries, { ...entry, id: "e" + (entries.length + 1) + "-" + entry.typeId }];
}

export function statusOf(due, today) {
  if (today > due) return "late";
  const diff = Math.round((new Date(due + "T00:00:00Z") - new Date(today + "T00:00:00Z")) / 86400000);
  if (diff <= 3) return "soon";
  return "ok";
}

export function replacementPlan(entries, todayISO) {
  const rows = entries.map(e => {
    const due = addDays(e.lastDone, e.days);
    return { ...e, due, status: statusOf(due, todayISO) };
  });
  rows.sort((a, b) => a.due < b.due ? -1 : a.due > b.due ? 1 : 0);
  const counts = { late: 0, soon: 0, ok: 0 };
  for (const r of rows) counts[r.status] += 1;
  return { rows, counts };
}

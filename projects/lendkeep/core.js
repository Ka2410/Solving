// المُعار — سجل الأشياء المستعارة والمُعارة: حالة كل عنصر، المتأخر، وملخص حسب الشخص.
// كل الدوال خالصة: "اليوم" يُمرَّر كوسيط (صيغة ISO)، لا قراءة من تاريخ النظام.

export const DIRECTIONS = Object.freeze(["lent", "borrowed"]);
export const DUE_SOON_DAYS = 7;

function iso(s, label) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s ?? "")) || Number.isNaN(Date.parse(s + "T00:00:00Z"))) {
    throw new RangeError(label + " يجب أن يكون تاريخًا بصيغة YYYY-MM-DD.");
  }
  return String(s);
}

export function daysBetween(aIso, bIso) {
  return Math.round((Date.parse(bIso + "T00:00:00Z") - Date.parse(aIso + "T00:00:00Z")) / 86400000);
}

/**
 * إضافة عنصر: name، person، direction "lent" (أعطيته لغيرك) أو "borrowed" (أخذته من غيرك)،
 * date تاريخ المعاملة، dueDate اختياري، notes اختياري.
 */
export function addItem(items, { name, person, direction, date, dueDate, notes }) {
  const n = String(name ?? "").trim().slice(0, 80);
  const p = String(person ?? "").trim().slice(0, 60);
  if (!n) throw new RangeError("اكتب اسم الشيء المعار.");
  if (!p) throw new RangeError("اكتب اسم الشخص.");
  if (!DIRECTIONS.includes(direction)) throw new RangeError("الاتجاه يجب أن يكون lent أو borrowed.");
  const d = iso(date, "تاريخ المعاملة");
  if (dueDate !== undefined && dueDate !== null && dueDate !== "") {
    const dd = iso(dueDate, "تاريخ الاستحقاق");
    if (dd < d) throw new RangeError("تاريخ الاستحقاق يجب أن يكون في تاريخ المعاملة أو بعده.");
    dueDate = dd;
  } else {
    dueDate = null;
  }
  const item = {
    id: `${d}:${direction}:${n}:${p}`,
    name: n, person: p, direction, date: d, dueDate,
    notes: String(notes ?? "").slice(0, 200),
    returnedDate: null,
  };
  return [...items, item];
}

export function markReturned(items, id, returnedIso) {
  const r = iso(returnedIso, "تاريخ الإرجاع");
  let found = false;
  const next = items.map((it) => {
    if (it.id !== id) return it;
    found = true;
    if (r < it.date) throw new RangeError("تاريخ الإرجاع يجب أن يكون بعد تاريخ المعاملة.");
    return { ...it, returnedDate: r };
  });
  if (!found) throw new RangeError("العنصر غير موجود.");
  return next;
}

/**
 * حالة عنصر بالنسبة لتاريخ مرجعي:
 * returned → أُرجع، overdue → تجاوز استحقاقه، due-soon → يُستحق خلال 7 أيام، outstanding → سارٍ.
 */
export function statusOf(item, todayIso) {
  const today = iso(todayIso, "تاريخ اليوم");
  if (item.returnedDate) return "returned";
  if (item.dueDate) {
    if (item.dueDate < today) return "overdue";
    if (daysBetween(today, item.dueDate) <= DUE_SOON_DAYS) return "due-soon";
  }
  return "outstanding";
}

export function summarize(items, todayIso) {
  const counts = { returned: 0, overdue: 0, "due-soon": 0, outstanding: 0 };
  const byPerson = new Map();
  for (const it of items) {
    const s = statusOf(it, todayIso);
    counts[s] += 1;
    const k = it.person;
    if (!byPerson.has(k)) byPerson.set(k, { person: k, outstanding: 0, overdue: 0 });
    if (s !== "returned") {
      const row = byPerson.get(k);
      row.outstanding += 1;
      if (s === "overdue") row.overdue += 1;
    }
  }
  return {
    counts,
    people: [...byPerson.values()].sort((a, b) => b.overdue - a.overdue || b.outstanding - a.outstanding),
    openItems: items.filter((it) => !it.returnedDate),
  };
}

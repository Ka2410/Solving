export const REVIEW_OFFSETS = Object.freeze([2, 7]);

export function parseISODate(value, label = "التاريخ") {
  const s = String(value ?? "").trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) throw new TypeError(label + " يجب أن يكون بصيغة YYYY-MM-DD.");
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) throw new RangeError(label + " تاريخ غير موجود.");
  return date;
}

function addDays(date, n) {
  return new Date(date.getTime() + n * 86400000);
}

function iso(date) {
  return date.toISOString().slice(0, 10);
}

function positiveInt(value, label, max = 10000) {
  const n = typeof value === "number" ? value : Number(String(value ?? "").trim().replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660)));
  if (!Number.isInteger(n) || n <= 0 || n > max) throw new RangeError(label + " يجب أن يكون عددًا صحيحًا موجبًا.");
  return n;
}

export function validateInputs({ startDate, examDate, subjects, dailyMinutes, sessionMinutes }) {
  const start = parseISODate(startDate, "بداية التحضير");
  const exam = parseISODate(examDate, "يوم الامتحان");
  if (exam.getTime() <= start.getTime()) throw new RangeError("يوم الامتحان يجب أن يكون بعد بداية التحضير.");
  if (!Array.isArray(subjects) || subjects.length === 0) throw new TypeError("أضف مادة واحدة على الأقل.");
  const clean = subjects.map((s, i) => {
    const name = String(s?.name ?? "").trim().slice(0, 60);
    if (!name) throw new TypeError("اسم المادة رقم " + (i + 1) + " مطلوب.");
    return { name, units: positiveInt(s.units, "عدد دروس «" + name + "»", 500) };
  });
  const daily = positiveInt(dailyMinutes, "دقائق المذاكرة اليومية", 720);
  const session = positiveInt(sessionMinutes, "مدة الجلسة", 240);
  if (session > daily) throw new RangeError("مدة الجلسة أطول من دقائق اليوم المتاحة.");
  return { start, exam, subjects: clean, daily, session };
}

// Interleave units round-robin across subjects so no single subject hogs consecutive sessions.
export function firstPassQueue(subjects) {
  const queues = subjects.map(s => ({ name: s.name, next: 1, units: s.units }));
  const queue = [];
  let remaining = queues.reduce((sum, q) => sum + q.units, 0);
  while (remaining > 0) {
    for (const q of queues) {
      if (q.next <= q.units) {
        queue.push({ subject: q.name, unit: q.next, type: "first" });
        q.next += 1;
        remaining -= 1;
      }
    }
  }
  return queue;
}

export function buildPlan(input) {
  const { start, exam, subjects, daily, session } = validateInputs(input);
  const dayCount = Math.round((exam.getTime() - start.getTime()) / 86400000);
  const capacity = Math.max(1, Math.floor(daily / session));
  const days = Array.from({ length: dayCount }, (_, i) => ({ index: i, date: addDays(start, i), items: [] }));
  const lastDayIndex = dayCount - 1;
  const queue = firstPassQueue(subjects);
  const warnings = [];
  const firstPlacement = [];
  let qi = 0;
  for (let d = 0; d < dayCount && qi < queue.length; d++) {
    for (let slot = 0; slot < capacity && qi < queue.length; slot++) {
      const item = queue[qi++];
      days[d].items.push(item);
      firstPlacement.push({ ...item, dayIndex: d });
    }
  }
  if (qi < queue.length) warnings.push("عدد الدروس أكبر من الطاقة المتاحة قبل الامتحان (" + (queue.length - qi) + " درسًا لم يُجد له موضع). زد الدقائق اليومية أو ابدأ مبكرًا أو قلل الدروس.");
  for (const placement of firstPlacement) {
    for (const offset of REVIEW_OFFSETS) {
      const target = Math.min(placement.dayIndex + offset, lastDayIndex);
      days[target].items.push({ subject: placement.subject, unit: placement.unit, type: "review", afterDays: offset });
    }
  }
  let overloaded = false;
  for (const day of days) {
    if (day.items.length > capacity) {
      day.overloaded = true;
      overloaded = true;
    }
    day.items.sort((a, b) => (a.type === b.type ? a.unit - b.unit : a.type === "first" ? -1 : 1));
  }
  if (overloaded) warnings.push("بعض الأيام تجاوزت طاقتها بسبب جلسات المراجعة المتراكمة؛ راجع الأيام المعلَّمة وعدّل الدقائق أو التواريخ.");
  if (dayCount < REVIEW_OFFSETS[REVIEW_OFFSETS.length - 1] + 1) warnings.push("المدة المتاحة قصيرة؛ لن تحصل على مراجعة «بعد أسبوع» كاملة. حتى المدة القصيرة أفضل من السحب.");
  const reviewCount = days.reduce((sum, d) => sum + d.items.filter(i => i.type === "review").length, 0);
  return {
    days: days.map(d => ({ date: iso(d.date), items: d.items, overloaded: Boolean(d.overloaded) })),
    capacity,
    totalUnits: queue.length,
    reviewCount,
    warnings,
  };
}

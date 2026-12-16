// وقتي — توزيع وقت الامتحان على الأسئلة بالنسبة للدرجات: دقائق/درجة،
// زمن كل قسم وكل سؤال، مع فائض زمني محجوز للمراجعة. حساب خالص وحتمي.

function num(v, label, { min, max }) {
  const n = typeof v === "number" ? v : Number(String(v ?? "").trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)));
  if (!Number.isFinite(n) || n < min || n > max) throw new RangeError(`${label} بين ${min} و ${max}.`);
  return n;
}

function round1(x) { return Math.round(x * 10) / 10; }

/**
 * plan:
 * durationMinutes: زمن الامتحان، reserveMinutes: محجوز للمراجعة (0 فأكثر)،
 * sections: [{name, marks, questions}] — questions اختياري (افتراضي = عدد الأسئلة الفعلية).
 * يعيد دقائق/درجة، توزيعًا لكل قسم (بمنزلة عشرية)، وزمن السؤال الواحد.
 */
export function plan({ durationMinutes, reserveMinutes = 0, sections }) {
  const duration = num(durationMinutes, "زمن الامتحان (دقائق)", { min: 5, max: 600 });
  const reserve = num(reserveMinutes, "زمن المراجعة المحجوز", { min: 0, max: 300 });
  if (reserve >= duration) throw new RangeError("زمن المراجعة المحجوز يجب أن يكون أقل من زمن الامتحان.");
  if (!Array.isArray(sections) || sections.length === 0) throw new RangeError("أضف قسمًا واحدًا على الأقل.");
  if (sections.length > 20) throw new RangeError("أقسام كثيرة جدًا (الحد 20).");
  const normalized = sections.map((s, i) => {
    const marks = num(s.marks, `درجات القسم ${i + 1}`, { min: 1, max: 1000 });
    const questions = s.questions === undefined ? marks : num(s.questions, `عدد أسئلة القسم ${i + 1}`, { min: 1, max: 500 });
    return {
      name: String(s.name ?? "").trim().slice(0, 40) || `القسم ${i + 1}`,
      marks, questions,
    };
  });
  const totalMarks = normalized.reduce((s, x) => s + x.marks, 0);
  const usable = duration - reserve;
  const minutesPerMark = round1(usable / totalMarks);
  const rows = normalized.map((s) => {
    const minutes = round1(s.marks * minutesPerMark);
    return {
      ...s,
      minutes,
      perQuestion: round1(minutes / s.questions),
    };
  });
  const allocated = round1(rows.reduce((s, x) => s + x.minutes, 0));
  return {
    duration, reserve, usable,
    totalMarks,
    minutesPerMark,
    sections: rows,
    allocated,
    leftover: round1(usable - allocated),
  };
}

// نسخة بمنزلة واحدة لكل قسم مع إعادة توزيع الكسور على أكبر الأقسام حتى يساوي المجموع الزمن المتاح.
export function planInteger(p) {
  const base = plan(p);
  const floors = base.sections.map((s) => ({ ...s, intMinutes: Math.floor(s.minutes) }));
  let remainder = Math.round(base.usable - floors.reduce((s, x) => s + x.intMinutes, 0));
  const order = [...floors.keys()].sort((a, b) => base.sections[b].minutes - base.sections[a].minutes);
  let i = 0;
  while (remainder > 0 && order.length) {
    floors[order[i % order.length]].intMinutes += 1;
    remainder -= 1;
    i += 1;
  }
  return { ...base, sections: floors.map((s) => ({ ...s, perQuestionInt: round1(s.intMinutes / s.questions) })), allocatedInt: floors.reduce((s, x) => s + x.intMinutes, 0) };
}

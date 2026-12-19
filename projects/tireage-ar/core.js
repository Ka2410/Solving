// عمر الإطار — فك رموز DOT لتحديد تاريخ تصنيع الإطار وعمره مقابل إرشادات الاستبدال.
// المصادر:
// - NHTSA TireWise: آخر أربعة أرقام من رمز TIN تشير إلى أسبوع وسنة التصنيع: nhtsa.gov/vehicle-safety/tires
// - NTSB Tire Safety Symposium: توصية صانعي السيارات باستبدال الإطارات بعد 6 سنوات بغض النظر عن النقشة: ntsb.gov/news/events/Documents/2014_Tire_Safety_SYM_Panel_4a_Soodoo.pdf
// - حدود الصانعين (ميشلان وغيرها): حد أقصى مطلق 10 سنوات.

export const TIRE_AGE_GUIDANCE = {
  cautionYears: 5,   // بدء الحذر
  replaceYears: 6,   // توصية الصانعين بالاستبدال
  absoluteYears: 10, // الحد الأقصى المطلق عند كثير من الصانعين
};

function toLatinDigits(s) {
  return String(s ?? "").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

export function parseDot(raw) {
  const text = toLatinDigits(raw);
  const groups = text.match(/\d+/g);
  if (!groups || groups.length === 0) return { valid: false, reason: "لم يُعثر على أرقام في الرمز." };
  const last = groups[groups.length - 1];
  if (last.length < 4) return { valid: false, reason: "المجموعة الرقمية الأخيرة أقصر من أربعة أرقام (أسبوع × سنة)." };
  if (last.length === 5) return { valid: false, reason: "رمز غير قياسي: المجموعة الرقمية خمسة أرقام." };
  const tail = last.slice(-4);
  const week = Number(tail.slice(0, 2));
  const year = 2000 + Number(tail.slice(2, 4));
  if (week < 1 || week > 53) return { valid: false, reason: "رقم الأسبوع خارج النطاق (1-53)." };
  if (year < 2000 || year > 2100) return { valid: false, reason: "سنة غير منطقية." };
  return { valid: true, week, year, code: tail };
}

export function manufactureDate(parsed) {
  if (!parsed || !parsed.valid) throw new RangeError("رمز DOT غير صالح.");
  return new Date(Date.UTC(parsed.year, 0, 1 + (parsed.week - 1) * 7));
}

function monthsBetween(from, to) {
  const y = to.getUTCFullYear() - from.getUTCFullYear();
  const m = to.getUTCMonth() - from.getUTCMonth();
  const dayAdj = to.getUTCDate() < from.getUTCDate() ? -1 : 0;
  return y * 12 + m + dayAdj;
}

export function ageVerdict(raw, now = new Date()) {
  const parsed = parseDot(raw);
  if (!parsed.valid) return { valid: false, reason: parsed.reason };
  const made = manufactureDate(parsed);
  const months = monthsBetween(made, now);
  const years = months / 12;
  let level, message;
  if (years >= TIRE_AGE_GUIDANCE.absoluteYears) {
    level = "danger";
    message = "تجاوز الحد الأقصى المطلق (10 سنوات) لدى كثير من الصانعين: استبدل فورًا بغض النظر عن النقشة.";
  } else if (years >= TIRE_AGE_GUIDANCE.replaceYears) {
    level = "danger";
    message = "تجاوز 6 سنوات (توصية صانعي السيارات والنوابض بالاستبدال) وإن بدت النقشة سليمة.";
  } else if (years >= TIRE_AGE_GUIDANCE.cautionYears) {
    level = "warn";
    message = "اقترب من 6 سنوات: رتب الاستبدال وافحصه دوريًا.";
  } else {
    level = "ok";
    message = "ضمن العمر الموصى به؛ افحص النقشة والضغط دوريًا.";
  }
  return {
    valid: true, week: parsed.week, year: parsed.year, months, years,
    yearsDisplay: Math.floor(months / 12), monthsRemainder: months % 12,
    level, message,
    madeIso: made.toISOString().slice(0, 10),
  };
}

// دليل العناية — ترجمة رموز العناية بالمنسوجات (ISO 3758:2023) إلى تعليمات عربية مبسطة.
// المصادر:
// - ISO 3758:2023 Textiles — Care labelling code using symbols (صفحة المعيار الرسمية): iso.org/standard/74401.html
// - Ginetex (الجمعية الدولية لرموز العناية): ginetex.net/share/article/4201/care-symbols
// ملاحظة: رموز Ginetex مرخصة تجاريًا؛ هذه الأداة نصية وتصف الرمز بالكلمات ولا تعيد إنتاج صوره.

export const CARE_CONSTANTS = {
  standard: "ISO 3758:2023",
  washTempsC: [30, 40, 50, 60, 70, 95],
  ironMaxC: { 1: 110, 2: 150, 3: 200 },
};

function toLatinDigits(s) {
  return String(s ?? "").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}
function num(v, label, min, max) {
  if (v === null || v === undefined || (typeof v === "string" && v.trim() === "")) throw new RangeError(label);
  const n = Number(toLatinDigits(v).trim());
  if (!Number.isFinite(n) || n < min || (max !== undefined && n > max)) throw new RangeError(label);
  return n;
}

export function washInstruction(maxTemp, bars = 0, handWash = false) {
  const t = num(maxTemp, "درجة الغسيل: رقم بين 20 و100.", 20, 100);
  if (!CARE_CONSTANTS.washTempsC.includes(t)) {
    throw new RangeError("درجة الغسيل يجب أن تكون إحدى درجات ISO: 30/40/50/60/70/95.");
  }
  const b = num(bars, "عدد الشرطات: 0 أو 1 أو 2.", 0, 2);
  if (handWash) return { text: "غسيل يدوي فقط بماء بارد لا يتجاوز " + t + "°م؛ لا تغسل في الآلة.", level: "strict" };
  if (b === 2) return { text: "غسيل شديد اللطف في الآلة عند " + t + "°م كحد أقصى (دورة خفيفة جدًا وغسيل قصير).", level: "gentle" };
  if (b === 1) return { text: "غسيل لطيف في الآلة عند " + t + "°م كحد أقصى (دورة تركيبات دائمة).", level: "gentle" };
  return { text: "غسيل عادي في الآلة عند " + t + "°م كحد أقصى.", level: "normal" };
}

export function bleachInstruction(type) {
  switch (type) {
    case "allowed": return { text: "التبييض بالكلور مسموح عند اللزوم.", level: "normal" };
    case "nonChlorine": return { text: "مبيض غير كلوري فقط (أكسجيني)؛ لا كلور.", level: "caution" };
    case "not": return { text: "ممنوع التبييض نهائيًا، أي نوع من المبيض.", level: "strict" };
    default: throw new RangeError("نوع التبييض: allowed أو nonChlorine أو not.");
  }
}

export function dryInstruction(type) {
  switch (type) {
    case "tumbleNormal": return { text: "مجفف كهربائي مسموح على حرارة عادية.", level: "normal" };
    case "tumbleLow": return { text: "مجفف كهربائي مسموح على حرارة منخفضة فقط.", level: "caution" };
    case "noTumble": return { text: "ممنوع المجفف الكهربائي تمامًا.", level: "strict" };
    case "drip": return { text: "التجفيف بالتنقيط: علّق القطعة مبللة دون عصر قوي.", level: "gentle" };
    case "flat": return { text: "الجفاف ممدودًا على سطح مستوٍ للحفاظ على الشكل.", level: "gentle" };
    default: throw new RangeError("نوع التجفيف: tumbleNormal أو tumbleLow أو noTumble أو drip أو flat.");
  }
}

export function ironInstruction(dots) {
  const d = num(dots, "نقاط المكواة: 0 أو 1 أو 2 أو 3.", 0, 3);
  if (d === 0) return { text: "ممنوع الكي.", level: "strict" };
  const max = CARE_CONSTANTS.ironMaxC[d];
  const names = { 1: "الألياف الصناعية", 2: "الصوف والحرير", 3: "القطن والكتان" };
  return { text: "الكي مسموح حتى " + max + "°م (إعداد " + names[d] + " في معظم المكاوٍ).", level: d === 1 ? "caution" : "normal" };
}

export function dryCleanInstruction(type) {
  switch (type) {
    case "any": return { text: "التنظيف الجاف بمذيبات اعتيادية مسموح.", level: "normal" };
    case "gentle": return { text: "التنظيف الجاف بلطف فقط (مذيب محدود ودورة خفيفة).", level: "caution" };
    case "not": return { text: "ممنوع التنظيف الجاف.", level: "strict" };
    default: throw new RangeError("نوع التنظيف الجاف: any أو gentle أو not.");
  }
}

export function careSummary(input) {
  if (!input || typeof input !== "object") throw new RangeError("أدخل وصف الرموز ككائن.");
  const steps = [];
  if (input.wash) steps.push({ area: "الغسيل", ...washInstruction(input.wash.maxTemp, input.wash.bars, input.wash.handWash) });
  if (input.bleach) steps.push({ area: "التبييض", ...bleachInstruction(input.bleach) });
  if (input.dry) steps.push({ area: "التجفيف", ...dryInstruction(input.dry) });
  if (input.iron !== undefined && input.iron !== null) steps.push({ area: "الكوي", ...ironInstruction(input.iron) });
  if (input.dryClean) steps.push({ area: "التنظيف الجاف", ...dryCleanInstruction(input.dryClean) });
  if (steps.length === 0) throw new RangeError("أدخل رمزًا واحدًا على الأقل.");
  const warnings = steps.filter((s) => s.level === "strict" || s.level === "caution").length;
  return { steps, warnings, standard: CARE_CONSTANTS.standard };
}

// نفَس — مؤقت التنفس الصندوقي: أربع مراحل متساوية (شهيق، حبس، زفير، انتظار).
// نمط استرخاء عام موثق في مصادر طبية تعليمية (4-4-4-4 افتراضيًا)؛ معلومات عامة وليست نصيحة طبية.
// المصادر (اطلعت عليها 2026-12-23):
// - health.clevelandclinic.org/box-breathing-benefits — شرح تقنية 4-4-4-4 وفوائدها للاسترخاء.
// - acibademinternational.com/blog/box-breathing-the-4x4-technique-used-from-clinics-to-cockpits/ — التأثير غالبًا بين الدقيقة الأولى والثالثة؛ توصيات NHS وCleveland Clinic.

function num(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n)) throw new RangeError(label + ": أدخل رقمًا صحيحًا.");
  return n;
}

export const PHASES = ["شهيق", "حبس", "زفير", "انتظار"];

export function boxPhases({ seconds = 4, cycles = 4 } = {}) {
  const S = num(seconds, "ثواني المرحلة"), C = num(cycles, "عدد الدورات");
  if (!Number.isInteger(S) || S < 1 || S > 10) throw new RangeError("ثواني المرحلة: عدد صحيح من 1 إلى 10.");
  if (!Number.isInteger(C) || C < 1 || C > 50) throw new RangeError("عدد الدورات: عدد صحيح من 1 إلى 50.");
  const list = [];
  for (let c = 1; c <= C; c++) {
    for (let i = 0; i < 4; i++) list.push({ cycle: c, index: i, key: PHASES[i], seconds: S });
  }
  return list;
}

export function totalSeconds({ seconds = 4, cycles = 4 } = {}) {
  const S = num(seconds, "ثواني المرحلة"), C = num(cycles, "عدد الدورات");
  if (!Number.isInteger(S) || S < 1 || S > 10) throw new RangeError("ثواني المرحلة: عدد صحيح من 1 إلى 10.");
  if (!Number.isInteger(C) || C < 1 || C > 50) throw new RangeError("عدد الدورات: عدد صحيح من 1 إلى 50.");
  return S * 4 * C;
}

export function phaseAt({ seconds = 4, elapsed }) {
  const S = num(seconds, "ثواني المرحلة"), E = num(elapsed, "الزمن المنقضي");
  if (!Number.isInteger(S) || S < 1 || S > 10) throw new RangeError("ثواني المرحلة: عدد صحيح من 1 إلى 10.");
  if (E < 0) throw new RangeError("الزمن المنقضي: لا يكون سالبًا.");
  const idx = Math.floor(E / S) % 4;
  const cycle = Math.floor(E / (S * 4)) + 1;
  return { cycle, index: idx, key: PHASES[idx], remaining: S - (E % S) };
}

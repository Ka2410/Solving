// نقطتي — ما الدرجة التي أحتاجها في الاختبار النهائي لأصل إلى المجموع المطلوب؟
// المصادر:
// - الحاجة خدمة طلابية عالمية متكررة؛ أبرز بديل إنجليزي يخدمها بجمهور ضخم: RogerHub Final Grade Calculator: rogerhub.com/final-grade-calculator/
// - المعادلة القياسية للمجموع الموزون: المجموع = الحالي × (1 − وزن النهائي) + درجة النهائي × وزن النهائي.
// ملاحظة: الدرجات نسب مئوية 0-100 تُدخل كما تعلنها مؤسستك؛ لا يوجد معايرة درجات رسمية موحدة هنا.

function toLatinDigits(s) {
  return String(s ?? "").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}
function num(v, label, min, max) {
  if (v === null || v === undefined || (typeof v === "string" && v.trim() === "")) throw new RangeError(label);
  const n = Number(toLatinDigits(v).trim());
  if (!Number.isFinite(n) || n < min || (max !== undefined && n > max)) throw new RangeError(label);
  return n;
}

export function requiredFinal(currentPercent, targetPercent, finalWeightPercent) {
  const c = num(currentPercent, "درجتك الحالية: بين 0 و100.", 0, 100);
  const t = num(targetPercent, "درجتك المستهدفة: بين 0 و100.", 0, 100);
  const wRaw = num(finalWeightPercent, "وزن النهائي: بين 0 و100.", 0, 100);
  if (wRaw <= 0) throw new RangeError("وزن النهائي: أكبر من صفر.");
  const w = wRaw / 100;
  const required = (t - c * (1 - w)) / w;
  if (required > 100) {
    return { required: null, feasible: false, message: "غير ممكن رياضيًا: حتى درجة 100 في النهائي لا توصلك للهدف." };
  }
  if (required < 0) {
    return { required: 0, feasible: true, message: "هدفك مضمون ولو أجبت عن صفر في النهائي (حتى الحد الأدنى المسموح)." };
  }
  return { required, feasible: true, message: "تحتاج " + Math.ceil(required * 100) / 100 + "% في النهائي." };
}

export function projectedFinal(currentPercent, finalScore, finalWeightPercent) {
  const c = num(currentPercent, "درجتك الحالية: بين 0 و100.", 0, 100);
  const f = num(finalScore, "درجة النهائي المتوقعة: بين 0 و100.", 0, 100);
  const wRaw = num(finalWeightPercent, "وزن النهائي: بين 0 و100.", 0, 100);
  if (wRaw <= 0) throw new RangeError("وزن النهائي: أكبر من صفر.");
  const w = wRaw / 100;
  return c * (1 - w) + f * w;
}

export function weightedTotal(categories) {
  if (!Array.isArray(categories) || categories.length === 0) throw new RangeError("أدخل مكونًا واحدًا على الأقل.");
  let total = 0;
  let weights = 0;
  for (const cat of categories) {
    const s = num(cat.score, "درجة أحد المكونات: بين 0 و100.", 0, 100);
    const w = num(cat.weight, "وزن أحد المكونات: بين 0 و100.", 0, 100);
    total += s * (w / 100);
    weights += w;
  }
  if (Math.abs(weights - 100) > 0.001) {
    throw new RangeError("مجموع الأوزان يجب أن يساوي 100 وليس " + weights + ".");
  }
  return total;
}

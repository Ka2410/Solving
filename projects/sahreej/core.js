// صهريج — سعة خزان المياه وزمن تعبئته وعدد الصهاريج اللازمة.
// الحجم: مستطيل = ط×ع×ح، أسطواني = π×(القطر÷2)²×ح — بالامتار، و1 م³ = 1000 لتر.
// التدفق من اختبار الدلو: لتر الدلو ÷ الزمن بالدقائق = لتر/دقيقة.
// المصادر (اطلعت عليها 2026-12-23):
// - watertankcalculator.com/calculators/flow/tank-refill-time-calculator — زمن التعبئة من السعة ومعدل التدفق بتحويل الوحدات.
// - calcformula.com/liters-per-minute-calculator/ — طريقة اختبار الدلو (حجم معروف ÷ زمن الملء).

function num(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(label + ": أدخل رقمًا أكبر من صفر.");
  return n;
}

export function tankVolume({ shape, l = 0, w = 0, d = 0, h }) {
  const H = num(h, "الارتفاع");
  if (shape !== "rect" && shape !== "cyl") throw new RangeError("الشكل: rect أو cyl.");
  let m3;
  if (shape === "rect") {
    const L = num(l, "الطول"), W = num(w, "العرض");
    if (L > 50 || W > 50 || H > 50) throw new RangeError("الأبعاد: حتى 50 مترًا لكل بُعد.");
    m3 = L * W * H;
  } else {
    const D = num(d, "القطر");
    if (D > 50 || H > 50) throw new RangeError("الأبعاد: حتى 50 مترًا لكل بُعد.");
    m3 = Math.PI * (D / 2) * (D / 2) * H;
  }
  const liters = Math.round(m3 * 1000 * 100) / 100;
  return { m3: Math.round(m3 * 1000) / 1000, liters };
}

export function flowFromBucket({ bucketL, seconds }) {
  const b = num(bucketL, "حجم الدلو"), s = num(seconds, "الزمن");
  if (s > 3600) throw new RangeError("الزمن: حتى 3600 ثانية.");
  const lmin = Math.round((b / (s / 60)) * 100) / 100;
  return { lmin };
}

export function fillPlan({ liters, flowLmin, tankerL = 0 }) {
  const V = num(liters, "السعة"), F = num(flowLmin, "التدفق");
  const T = Number(tankerL);
  if (!Number.isFinite(T) || T < 0) throw new RangeError("سعة الصهريج: رقم لا يقل عن صفر.");
  const minutes = Math.round((V / F) * 10) / 10;
  const hours = Math.round((minutes / 60) * 100) / 100;
  const loads = T > 0 ? Math.ceil(V / T - 1e-9) : null;
  return { minutes, hours, loads };
}

// مقياس الجنيه — أثر التضخم على القيمة الشرائية بمعدلات الجهاز المركزي للتعبئة العامة والإحصاء (CAPMAS).
// المصادر (معدلات سنوية نقطة-إلى-نقطة كما نشرتها CAPMAS ونقلتها الصحافة المؤرخة):
// - ديسمبر 2024: التضخم السنوي 23.4% (أصول مصر، نقلًا عن تقرير CAPMAS لديسمبر 2025): osoulmisrmagazine.com/427284
// - ديسمبر 2025: التضخم السنوي 10.3% والرقم القياسي 264.2 نقطة (أصول مصر / الاستثمار العربي، يناير 2026): osoulmisrmagazine.com/427284
// - نوفمبر 2026: التضخم السنوي 14.1% والرقم القياسي 301.0 نقطة، بارتفاع شهري 1.7% (فيتو غيت، 10 ديسمبر 2026): vetogate.com/5788220
// - أكتوبر 2026: التضخم السنوي للمدن 12.7% (Trading Economics نقلًا عن CAPMAS): ar.tradingeconomics.com/egypt/inflation-cpi

export const SOURCED_RATES = [
  { from: "2023-12", to: "2024-12", percent: 23.4, kind: "annual", source: "CAPMAS عبر أصول مصر (osoulmisrmagazine.com/427284)" },
  { from: "2024-12", to: "2025-12", percent: 10.3, kind: "annual", source: "CAPMAS عبر أصول مصر (osoulmisrmagazine.com/427284)" },
  { from: "2025-11", to: "2026-11", percent: 14.1, kind: "annual", source: "CAPMAS عبر فيتو غيت 2026-12-10 (vetogate.com/5788220)" },
  { from: "2026-10", to: "2026-11", percent: 1.7, kind: "monthly", source: "CAPMAS عبر فيتو غيت 2026-12-10 (vetogate.com/5788220)" },
];

function toLatinDigits(s) {
  return String(s ?? "").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}
function num(v, label, min) {
  if (v === null || v === undefined || (typeof v === "string" && v.trim() === "")) throw new RangeError(label);
  const n = Number(toLatinDigits(v).trim());
  if (!Number.isFinite(n) || n < min) throw new RangeError(label);
  return n;
}

export function compound(amount, percents) {
  const a = num(amount, "المبلغ: رقم غير سالب.", 0);
  if (!Array.isArray(percents) || percents.length === 0) throw new RangeError("أدخل معدلًا واحدًا على الأقل.");
  let value = a;
  for (const p of percents) {
    const r = num(p, "المعدل: رقم (يمكن أن يكون سالبًا).", -100);
    value = value * (1 + r / 100);
  }
  return value;
}

export function reverse(target, percents) {
  const t = num(target, "المبلغ الهدف: رقم غير سالب.", 0);
  if (!Array.isArray(percents) || percents.length === 0) throw new RangeError("أدخل معدلًا واحدًا على الأقل.");
  let value = t;
  for (let i = percents.length - 1; i >= 0; i--) {
    const r = num(percents[i], "المعدل: رقم.", -100);
    if (r <= -100) throw new RangeError("المعدل: أكبر من -100.");
    value = value / (1 + r / 100);
  }
  return value;
}

export function averageAnnualRate(percents) {
  if (!Array.isArray(percents) || percents.length === 0) throw new RangeError("أدخل معدلًا واحدًا على الأقل.");
  let factor = 1;
  for (const p of percents) {
    const r = num(p, "المعدل: رقم.", -100);
    if (r <= -100) throw new RangeError("المعدل: أكبر من -100.");
    factor *= 1 + r / 100;
  }
  if (factor <= 0) throw new RangeError("لا يمكن حساب معدل سنوي متوسط لهذه المعدلات.");
  return (Math.pow(factor, 1 / percents.length) - 1) * 100;
}

export function lossPercent(percents) {
  if (!Array.isArray(percents) || percents.length === 0) throw new RangeError("أدخل معدلًا واحدًا على الأقل.");
  const grown = compound(100, percents);
  return (1 - 100 / grown) * 100;
}

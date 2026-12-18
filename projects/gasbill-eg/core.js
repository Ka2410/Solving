// غازي — فاتورة الغاز الطبيعي المنزلي بالشرائح.
// المصدر: شرائح سارية منذ قرار لجنة تسعير المواد البترولية في مارس 2026، مؤكدة في ديسمبر 2026:
// الشريحة الأولى (حتى 30 م³) = 6 ج، الثانية (أكثر من 30 حتى 60 م³) = 8 ج، الثالثة (أكثر من 60 م³) = 12 ج.
// المصادر المؤرخة: cairomubasher.com/262085 (ديسمبر 2026)، elbalad.news/7212074 (10 ديسمبر 2026).

export const EGYPT_GAS_2026 = {
  effectiveFrom: "2026-03-01",
  tiers: [
    { upTo: 30, egp: 6 },
    { upTo: 60, egp: 8 },
    { upTo: null, egp: 12 }, // null = بلا سقف
  ],
};

function toLatinDigits(s) {
  return String(s ?? "").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

function num(v, label, min) {
  if (v === null || v === undefined || (typeof v === "string" && v.trim() === "")) throw new RangeError(label);
  const n = Number(toLatinDigits(v).trim());
  if (!Number.isFinite(n) || n < min) throw new RangeError(label);
  return n;
}

function validateTiers(tiers) {
  if (!Array.isArray(tiers) || tiers.length < 1) throw new RangeError("شرائح غير صالحة.");
  let prev = 0;
  for (const t of tiers) {
    if (!Number.isFinite(t.egp) || t.egp < 0) throw new RangeError("سعر شريحة غير صالح.");
    if (t.upTo !== null && (!Number.isFinite(t.upTo) || t.upTo <= prev)) throw new RangeError("حدود شرائح غير صالحة.");
    prev = t.upTo === null ? prev : t.upTo;
  }
  return tiers;
}

// حساب تراكمي هامشي: كل شريحة تُحسب على وحداتها فقط (الاستهلاك فوق 30 لا يرفع سعر أول 30).
export function gasBill(m3, tiers = EGYPT_GAS_2026.tiers) {
  const consumption = num(m3, "الاستهلاك: رقم غير سالب.", 0);
  validateTiers(tiers);
  let remaining = consumption, prev = 0, total = 0;
  const rows = [];
  for (const t of tiers) {
    const cap = t.upTo === null ? Infinity : t.upTo;
    const units = Math.min(remaining, cap - prev);
    if (units > 0) {
      const amount = units * t.egp;
      total += amount;
      rows.push({ from: prev + 1, to: t.upTo === null ? null : t.upTo, units, rate: t.egp, amount });
      remaining -= units;
    }
    prev = cap;
    if (remaining <= 0) break;
  }
  if (remaining > 1e-9) throw new RangeError("شرائح غير مكتملة في الإعداد.");
  return { consumption, total, rows };
}

// كم مترًا مكعبًا يبقى ليعبر الاستهلاك إلى الشريحة التالية الأغلى؟
export function unitsToNextTier(m3, tiers = EGYPT_GAS_2026.tiers) {
  const consumption = num(m3, "الاستهلاك: رقم غير سالب.", 0);
  const next = tiers.find((t) => t.upTo !== null && consumption < t.upTo);
  if (!next) return null;
  return { nextLimit: next.upTo, remaining: Math.round((next.upTo - consumption) * 1000) / 1000 };
}

// تقدير شهري من متوسط الاستهلاك اليومي.
export function monthlyFromDaily(dailyM3, tiers = EGYPT_GAS_2026.tiers) {
  const d = num(dailyM3, "الاستهلاك اليومي: أكبر من صفر.", 0.0001);
  return gasBill(d * 30, tiers);
}
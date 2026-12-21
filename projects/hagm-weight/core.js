// وزنك الحجمي — حساب الوزن الحجمي والقابل للفوترة للشحنات.
// القاعدة: الوزن القابل للفوترة = الأكبر بين الوزن الفعلي والوزن الحجمي (الحجم ÷ المقام).
// المقامات: 6000 للشحن الجوي العام (IATA/TACT)، 5000 للشركات السريعة (DHL/FedEx/UPS)، 3000-4000 للبري غالبًا.
// المصادر (اطلعت عليها 2026-12-20): carraglobe.com/volumetric-weight-calculator/، cargomath.com، blog.gettransport.com (دليل 2026).

export const DIVISORS = { air: 6000, express: 5000, road: 3000 };
export const DIVISOR_LABELS = { air: "شحن جوي عام (IATA 6000)", express: "شركات سريعة (5000)", road: "نقل بري (3000)" };

function positive(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(label + ": رقم موجب أكبر من صفر.");
  return n;
}

export function roundUpStep(x, step = 0.5) {
  const s = Number(step);
  if (!Number.isFinite(s) || s <= 0) throw new RangeError("خطوة التقريب: رقم موجب.");
  return Math.ceil(x / s) * s;
}

export function volumetricWeight(lengthCm, widthCm, heightCm, qty, divisor) {
  const l = positive(lengthCm, "الطول");
  const w = positive(widthCm, "العرض");
  const h = positive(heightCm, "الارتفاع");
  const q = positive(qty, "عدد القطع");
  const dv = positive(divisor, "المقام الحجمي");
  const volCm3 = l * w * h * q;
  const vw = volCm3 / dv;
  return { volCm3, cbm: volCm3 / 1e6, volumetricKg: Math.round(vw * 100) / 100 };
}

export function chargeableWeight({ length, width, height, qty = 1, divisor, actualKg }) {
  const actual = positive(actualKg, "الوزن الفعلي");
  const r = volumetricWeight(length, width, height, qty, divisor);
  const chargeable = roundUpStep(Math.max(r.volumetricKg, actual));
  const basis = r.volumetricKg >= actual ? "volumetric" : "actual";
  return { ...r, actualKg: actual, chargeableKg: chargeable, basis };
}

export function compareDivisors({ length, width, height, qty = 1, actualKg }) {
  return Object.entries(DIVISORS).map(([key, dv]) => ({
    key, label: DIVISOR_LABELS[key],
    ...chargeableWeight({ length, width, height, qty, divisor: dv, actualKg })
  }));
}

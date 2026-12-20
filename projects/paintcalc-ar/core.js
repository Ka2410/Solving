// دهاني — حساب كميات الدهانات للغرفة (محليًا).
// التغطية المرجعية: 10-12 م²/لتر للطبقة الواحدة للطلاء المائي الداخلي وفق أوراق الشركات الفنية.
// المصادر (اطلعت عليها 2026-12-20): edwardbulmerpaint.co.uk (ورقة فنية: 10-12 م²/لتر/طبقة)، calcoi.com (9-12 م²/لتر).
// الافتراضات: الباب 1.6 م² والنافذة 1.8 م²؛ قابلة للتعديل بالعدد فقط في هذه النسخة.

export const DEFAULT_COVERAGE = 10; // م²/لتر/طبقة (تقدير متحفظ من نطاق 9-12)
export const DOOR_AREA = 1.6;
export const WINDOW_AREA = 1.8;

function positive(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(label + ": رقم موجب أكبر من صفر.");
  return n;
}

export function wallArea({ length, width, height, doors = 0, windows = 0 }) {
  const l = positive(length, "الطول");
  const w = positive(width, "العرض");
  const h = positive(height, "الارتفاع");
  const d = Number(doors), win = Number(windows);
  if (!Number.isFinite(d) || d < 0 || !Number.isFinite(win) || win < 0) throw new RangeError("عدد الأبواب والنوافذ: أعداد غير سالبة.");
  const gross = 2 * (l + w) * h;
  const openings = d * DOOR_AREA + win * WINDOW_AREA;
  return { gross, openings, net: Math.max(0, gross - openings) };
}

export function paintNeeds({ length, width, height, doors = 0, windows = 0, coats, coverage = DEFAULT_COVERAGE, wastePct = 0, ceiling = false, canSize = 5 }) {
  const c = positive(coats, "عدد الطبقات");
  const cov = positive(coverage, "التغطية م²/لتر");
  const waste = Number(wastePct);
  if (!Number.isFinite(waste) || waste < 0 || waste > 100) throw new RangeError("نسبة الهدر: بين 0 و100.");
  const can = positive(canSize, "حجم العبوة لتر");
  const walls = wallArea({ length, width, height, doors, windows });
  const area = walls.net + (ceiling ? positive(length, "الطول") * positive(width, "العرض") : 0);
  const liters = (area * c) / cov;
  const withWaste = liters * (1 + waste / 100);
  const cans = Math.ceil(withWaste / can);
  return { ...walls, area, liters: Math.round(liters * 100) / 100, withWaste: Math.round(withWaste * 100) / 100, cans };
}

export function costOf(needs, pricePerCan) {
  const p = Number(pricePerCan);
  if (!Number.isFinite(p) || p < 0) throw new RangeError("سعر العبوة: رقم غير سالب.");
  return Math.round(needs.cans * p * 100) / 100;
}

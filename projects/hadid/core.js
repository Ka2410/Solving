// حديد — وزن حديد التسليح من القطر بالملم والطول والعدد.
// القاعدة الهندسية المتداولة: وزن المتر = ق²÷162 (كجم/م)، مشتقة من كثافة الصلب 7850 كجم/م³:
// 7850 × (π/4) ÷ 1,000,000 ≈ 1/162. الجدول الرسمي IS 1786 يستخدم القيمة الدقيقة فتكون أرقامه أدنى بقليل.
// المصادر (اطلعت عليها 2026-12-23):
// - jivialcomposite.com/rebar-weight-chart-calculator — اشتقاق 162 من 7850، وقضيب 12 م من ق12 ≈ 10.7 كجم.
// - engineeringnepal.com.np (منشور 2026-10) — D²/162 وجدول IS 1786: ق25 = 3.85 كجم/م، ق32 = 6.31 كجم/م.
// - qscivilcalc.com/steel-weight-calculator — القيم المتداولة: ق12 = 0.888، ق16 = 1.578، ق20 = 2.466 كجم/م.

function num(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(label + ": أدخل رقمًا أكبر من صفر.");
  return n;
}

export function rebarWeight({ diameterMm, lengthM = 12, count = 1 }) {
  const d = num(diameterMm, "القطر"), L = num(lengthM, "طول القضيب"), c = num(count, "العدد");
  if (d < 5 || d > 50) throw new RangeError("القطر: بين 5 و50 ملم.");
  if (L > 24) throw new RangeError("طول القضيب: حتى 24 مترًا.");
  if (!Number.isInteger(c) || c > 100000) throw new RangeError("العدد: عدد صحيح حتى 100000.");
  const kgPerM = Math.round(((d * d) / 162) * 1000) / 1000;
  const perBar = Math.round(kgPerM * L * 100) / 100;
  const total = Math.round(kgPerM * L * c * 100) / 100;
  return { kgPerM, perBar, total };
}

export function weightTable() {
  return [6, 8, 10, 12, 16, 20, 25, 32, 40].map((d) => ({ d, kgPerM: Math.round(((d * d) / 162) * 1000) / 1000 }));
}

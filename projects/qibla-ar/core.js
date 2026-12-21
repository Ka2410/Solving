// قِبلة — اتجاه القبلة من أي إحداثيات (الاتجاه الابتدائي على الدائرة العظمى).
// إحداثيات الكعبة المعتمدة: 21.422478°N، 39.825183°E.
// المصادر (اطلعت عليها 2026-12-21):
// - en.wikipedia.org/wiki/Qibla — قسم "Calculations with spherical trigonometry":
//   الصيغة q = atan2(sin ΔL, cos φ·tan φQ − sin φ·cos ΔL)، ومثال موثق: يوجياكارتا (7.8°S، 110.36°E) → 295° تقريبًا.
// - en.wikipedia.org/wiki/Qibla_compass — الحاجة إلى إحداثيات دقيقة للموقع وللمكة.
// الناتج اتجاه جغرافي من الشمال الحقيقي؛ البوصلة المغناطيسية تحتاج تصحيح الانحراف المغناطيسي لكل موقع.

const toRad = (d) => (d * Math.PI) / 180;
const toDeg = (r) => (r * 180) / Math.PI;

export const KAABA = { lat: 21.422478, lng: 39.825183 };

export function qiblaBearing(lat, lng) {
  const la = Number(lat), lo = Number(lng);
  if (!Number.isFinite(la) || la < -90 || la > 90) throw new RangeError("خط العرض بين -90 و90.");
  if (!Number.isFinite(lo) || lo < -180 || lo > 180) throw new RangeError("خط الطول بين -180 و180.");
  const dL = toRad(KAABA.lng - lo);
  const y = Math.sin(dL);
  const x = Math.cos(toRad(la)) * Math.tan(toRad(KAABA.lat)) - Math.sin(toRad(la)) * Math.cos(dL);
  const b = toDeg(Math.atan2(y, x));
  return Math.round((((b % 360) + 360) % 360) * 100) / 100;
}

export function distanceKm(lat, lng) {
  const la = Number(lat), lo = Number(lng);
  if (!Number.isFinite(la) || la < -90 || la > 90) throw new RangeError("خط العرض بين -90 و90.");
  if (!Number.isFinite(lo) || lo < -180 || lo > 180) throw new RangeError("خط الطول بين -180 و180.");
  const R = 6371;
  const dLat = toRad(KAABA.lat - la), dLng = toRad(KAABA.lng - lo);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(la)) * Math.cos(toRad(KAABA.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)) * 10) / 10;
}

export const COMPASS8 = ["شمال", "شمال شرق", "شرق", "جنوب شرق", "جنوب", "جنوب غرب", "غرب", "شمال غرب"];

export function compassName(bearing) {
  const b = Number(bearing);
  if (!Number.isFinite(b) || b < 0 || b >= 360) throw new RangeError("الاتجاه بين 0 و360.");
  return COMPASS8[Math.round(b / 45) % 8];
}

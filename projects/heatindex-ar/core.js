// حرّي — مؤشر الإجهاد الحراري (Heat Index) بمعادلة NOAA/NWS الرسمية.
// المصدر: معادلة Rothfusz الانحدارية المعتمدة لدى NOAA/NWS مع التصحيحين الموثقين:
// wpc.ncep.noaa.gov/html/heatindex_equation.shtml و weather.gov/media/ffc/ta_htindx.PDF (SR 90-23، 1990).
// سياق محلي: موجات حر شديدة ضربت مصر في يونيو 2026 بتحذيرات رسمية — dostor.org/5610643، almasryalyoum.com/news/details/4303218.

function toF(c) { return (c * 9) / 5 + 32; }
function toC(f) { return ((f - 32) * 5) / 9; }

export const HI_F_THRESHOLDS_C = { caution: 26.7, extremeCaution: 32.2, danger: 39.4, extremeDanger: 51.1 };

function num(v, label, min, max = Infinity) {
  if (v === null || v === undefined || (typeof v === "string" && v.trim() === "")) throw new RangeError(label);
  const n = Number(String(v ?? "").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).trim());
  if (!Number.isFinite(n) || n < min || n > max) throw new RangeError(label);
  return n;
}

// إجراء NWS الكامل: الصيغة المبسطة أولًا، ثم انحدار Rothfusz عند الحرارة العالية، مع تصحيحَي الرطوبة.
export function heatIndexF(tF, rh) {
  const t = num(tF, "درجة الحرارة بالفهرنهايت.", -80, 160);
  const h = num(rh, "الرطوبة النسبية بين 0 و100%.", 0, 100);
  const simple = 0.5 * (t + 61 + (t - 68) * 1.2 + h * 0.094);
  let hi = simple;
  if ((simple + t) / 2 >= 80) {
    hi = -42.379 + 2.04901523 * t + 10.14333127 * h - 0.22475541 * t * h - 0.00683783 * t * t - 0.05481717 * h * h + 0.00122874 * t * t * h + 0.00085282 * t * h * h - 0.00000199 * t * t * h * h;
    if (h < 13 && t >= 80 && t <= 112) hi -= ((13 - h) / 4) * Math.sqrt((17 - Math.abs(t - 95)) / 17);
    if (h > 85 && t >= 80 && t <= 87) hi += ((h - 85) / 10) * ((87 - t) / 5);
  }
  return hi;
}

export function heatIndexC(tC, rh) {
  const c = num(tC, "درجة الحرارة بين -60 و70 مئوية.", -60, 70);
  return toC(heatIndexF(toF(c), num(rh, "الرطوبة النسبية بين 0 و100%.", 0, 100)));
}

export function riskBand(hiC) {
  const c = num(hiC, "المؤشر بالمئوية.", -100, 100);
  if (c < HI_F_THRESHOLDS_C.caution) return { band: "عادية", advice: "لا إجهاد حراري متوقع من الحرارة وحدها." };
  if (c < HI_F_THRESHOLDS_C.extremeCaution) return { band: "احتراس", advice: "مع التعرض الطويل والنشاط قد يحدث إجهاد حراري." };
  if (c < HI_F_THRESHOLDS_C.danger) return { band: "خطر كبير", advice: "احتمال إجهاد حراري وتشنجات وإنهاك مع التعرض المطول." };
  if (c < HI_F_THRESHOLDS_C.extremeDanger) return { band: "خطر", advice: "احتمال ضربة شمس مع التعرض المطول أو النشاط الشاق." };
  return { band: "خطر بالغ", advice: "ضربة شمس وشلل حراري بليغ ممكن حتى مع تعرض قصير — تجنب التعرض." };
}
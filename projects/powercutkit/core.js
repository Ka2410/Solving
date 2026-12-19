// عزّم — مخطط بديل انقطاع الكهرباء: حمل الأجهزة، قدرة العاكس، سعة البطارية، وساعات التشغيل.
// المصادر:
// - الشركة القابضة لكهرباء مصر: عودة خطة تخفيف الأحمال من 3 إلى 7 مساءً (بيان رسمي): eehc.gov.eg/CMSEehc/الاخبار/بيان-هام/
// - خطة إنهاء تخفيف الأحمال وتمويل 1.2 مليار دولار (المصري اليوم، 2024): almasryalyoum.com/news/details/3213607
// - التصريحات الرسمية عام 2026: لا انقطاعات متوقعة لصيف 2026 مع نمو أحمال نحو 2000 ميجاوات (مصر الآن / متن نيوز): misrelaan.com/article/101415

export const OUTAGE_DEFAULTS = {
  powerFactor: 0.8,
  headroomFactor: 1.25,
  batteryVolts: 12,
  depthOfDischargePercent: 50,
  standardVa: [500, 1000, 1500, 2000, 3000, 5000],
  starterAppliances: [
    { name: "ثلاجة", watts: 150, hours: 4 },
    { name: "مروحة", watts: 75, hours: 5 },
    { name: "راوتر إنترنت", watts: 10, hours: 6 },
    { name: "إضاءة LED (٥ وحدات)", watts: 50, hours: 5 },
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

export function totalWattHours(appliances) {
  if (!Array.isArray(appliances) || appliances.length === 0) throw new RangeError("أدخل جهازًا واحدًا على الأقل.");
  return appliances.reduce((sum, a) => {
    const w = num(a.watts, "قدرة الجهاز: أكبر من صفر.", 0.0001);
    const h = num(a.hours, "ساعات التشغيل: صفر أو أكثر.", 0);
    const c = a.count === undefined ? 1 : num(a.count, "العدد: أكبر من صفر.", 0.0001);
    return sum + w * h * c;
  }, 0);
}

export function peakWatts(appliances) {
  if (!Array.isArray(appliances) || appliances.length === 0) throw new RangeError("أدخل جهازًا واحدًا على الأقل.");
  return appliances.reduce((sum, a) => {
    const w = num(a.watts, "قدرة الجهاز: أكبر من صفر.", 0.0001);
    const c = a.count === undefined ? 1 : num(a.count, "العدد: أكبر من صفر.", 0.0001);
    return sum + w * c;
  }, 0);
}

export function inverterVa(peak, powerFactor = OUTAGE_DEFAULTS.powerFactor, headroom = OUTAGE_DEFAULTS.headroomFactor) {
  const p = num(peak, "الذروة: أكبر من صفر.", 0.0001);
  const pf = num(powerFactor, "معامل القدرة: بين 0 و1.", 0.0001);
  if (pf > 1) throw new RangeError("معامل القدرة: بين 0 و1.");
  const h = num(headroom, "هامش الأمان: أكبر من 1.", 1);
  return (p / pf) * h;
}

export function suggestStandardVa(va, standards = OUTAGE_DEFAULTS.standardVa) {
  const v = num(va, "القدرة المطلوبة: أكبر من صفر.", 0.0001);
  if (!Array.isArray(standards) || standards.length === 0) throw new RangeError("قائمة المقاسات فارغة.");
  const sorted = [...standards].sort((a, b) => a - b);
  for (const s of sorted) if (s >= v) return s;
  return null; // لا مقاس قياسي كافٍ
}

export function batteryAh(wattHours, volts = OUTAGE_DEFAULTS.batteryVolts, dodPercent = OUTAGE_DEFAULTS.depthOfDischargePercent) {
  const wh = num(wattHours, "الطاقة المطلوبة: أكبر من صفر.", 0.0001);
  const v = num(volts, "جهد النظام: أكبر من صفر.", 1);
  const d = num(dodPercent, "عمق التفريغ: بين 1 و100.", 1);
  if (d > 100) throw new RangeError("عمق التفريغ: بين 1 و100.");
  return wh / (v * (d / 100));
}

export function runtimeHours(batteryAhValue, volts, loadWatts, dodPercent = OUTAGE_DEFAULTS.depthOfDischargePercent) {
  const ah = num(batteryAhValue, "سعة البطارية: أكبر من صفر.", 0.0001);
  const v = num(volts, "جهد النظام: أكبر من صفر.", 1);
  const l = num(loadWatts, "الحمل: أكبر من صفر.", 0.0001);
  const d = num(dodPercent, "عمق التفريغ: بين 1 و100.", 1);
  if (d > 100) throw new RangeError("عمق التفريغ: بين 1 و100.");
  return (ah * v * (d / 100)) / l;
}

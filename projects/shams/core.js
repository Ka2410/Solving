// شمسي — تقدير أولي لنظام الطاقة الشمسية المنزلي، محليًا بلا أي إرسال.
// المرجع (اطلعت عليه 2026-12-24): Global Solar Atlas (البنك الدولي/الوكالة الدولية للطاقة المتجددة):
// خريطة إمكانات مصر الشمسية وPVOUT لكل كيلوواط مركّب —
// https://globalsolaratlas.info/download/egypt وبيانات الطبقة:
// https://datacatalog.worldbank.org/search/dataset/0041086/egypt-solar-irradiation-and-pv-power-potential-map
// الافتراضي هنا 1650 ك.و.ه/سنة لكل كيلوواط ذروة (نطاق مصر الواسع 1400-1800 حسب الموقع والتقنية) — عدّله.
// هذا تقدير أوّلي للسؤال «كم أحتاج تقريبًا؟» وليس عرض سعر: المقاولون يحسبون الظل والسقف
// ودرجات الحرارة وخسائر التوصيل والتنظيم المحلي. لا تخضع الأرقام لأي قرار شراء مباشر.

export const DEFAULTS = {
  pvout: 1650,
  panelW: 550,
  autonomyDays: 1,
  dod: 0.8,
  inverterEff: 0.9,
  peakLoadKw: 3,
  areaPerKwp: 5
};

function pos(v, name, max = Infinity) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0 || n > max) {
    throw new RangeError('قيمة ' + name + ' يجب أن تكون رقمًا موجبًا ضمن المدى.');
  }
  return n;
}

export function solarSize({ dailyKwh, pvout = DEFAULTS.pvout, panelW = DEFAULTS.panelW, autonomyDays = DEFAULTS.autonomyDays, dod = DEFAULTS.dod, inverterEff = DEFAULTS.inverterEff, peakLoadKw = DEFAULTS.peakLoadKw, areaPerKwp = DEFAULTS.areaPerKwp }) {
  const kwh = pos(dailyKwh, 'استهلاكك اليومي', 500);
  const pv = pos(pvout, 'الإنتاج السنوي لكل كيلوواط', 2600);
  const pw = pos(panelW, 'قدرة اللوح', 1000);
  const auto = pos(autonomyDays, 'أيام الاستقلال', 5);
  const d = pos(dod, 'عمق التفريغ', 1);
  const eff = pos(inverterEff, 'كفاءة العاكس/البطارية', 1);
  const peak = pos(peakLoadKw, 'حمولة الذروة', 100);
  const areaKwp = pos(areaPerKwp, 'مساحة لكل كيلوواط', 20);

  const systemKwpExact = (kwh * 365) / pv;
  const systemKwp = Math.round(systemKwpExact * 100) / 100;
  const panels = Math.ceil((systemKwpExact * 1000) / pw);
  const batteryKwh = Math.round((kwh * auto) / (d * eff) * 10) / 10;
  const inverterKw = Math.round(peak * 1.25 * 100) / 100;
  const area = Math.round(systemKwpExact * areaKwp * 10) / 10;
  const monthlyKwh = Math.round(kwh * 30.4);

  return { systemKwp, panels, batteryKwh, inverterKw, area, monthlyKwh, annualKwh: Math.round(kwh * 365), pvoutUsed: pv };
}

export function sanityNotes({ dailyKwh, pvout }) {
  const notes = [];
  const pv = Number(pvout);
  if (Number.isFinite(pv)) {
    if (pv > 1800) notes.push('قيمة الإنتاج أعلى من النطاق المصري الشائع (1400-1800)؛ تحقق من موقعك في أطلس الطاقة الشمسية.');
    if (pv < 1400) notes.push('قيمة الإنتاج أقل من النطاق المصري الشائع؛ قد يكون السبب ظلًا أو غبارًا أو موقعًا شماليًا.');
  }
  const k = Number(dailyKwh);
  if (Number.isFinite(k) && k > 40) notes.push('استهلاك أكبر من 40 ك.و.ه/يوم يعني نظامًا كبيرًا ومكلفًا؛ راجع إمكانية خفض الحمل أولًا.');
  return notes;
}

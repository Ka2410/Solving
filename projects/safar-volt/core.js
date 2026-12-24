// سفري كهربائيًا — هل جهازي يشتغل في بلد سفري؟ جهد وتردد وأنواع القوابس، محليًا بلا أي إرسال.
// المرجع (اطلعت عليه 2026-12-24): IEC World Plugs — القائمة الرسمية للجهد والتردد وأنواع القوابس
// لكل دولة: https://www.prd.iec.ch/world-plugs (اللجنة الكهروتقنية الدولية)
// وقائمة معيارية موسعة: https://www.worldstandards.eu/electricity/plug-voltage-by-country/
// بيانات الدول مقتطعة للدول الأكثر سفرًا من المنطقة العربية — ليس الشكل الرسمي للتفاصيل الدقيقة
// (بعض الدول فيها أكثر من جهد/تردد بالمناطق). افحص ملصق جهازك دائمًا (INPUT: 100-240V).
// مصر (بلد الأصل الافتراضي): 220 فولت، 50 هرتز، أنواع C/F.

export const HOME = { code: 'EG', name: 'مصر', voltage: 220, frequency: 50, types: ['C', 'F'] };

export const COUNTRIES = [
  { code: 'SA', name: 'السعودية', voltage: 230, frequency: 60, types: ['G'] },
  { code: 'AE', name: 'الإمارات', voltage: 230, frequency: 50, types: ['G'] },
  { code: 'QA', name: 'قطر', voltage: 240, frequency: 50, types: ['G'] },
  { code: 'KW', name: 'الكويت', voltage: 240, frequency: 50, types: ['G'] },
  { code: 'OM', name: 'عُمان', voltage: 240, frequency: 50, types: ['G'] },
  { code: 'BH', name: 'البحرين', voltage: 230, frequency: 50, types: ['G'] },
  { code: 'JO', name: 'الأردن', voltage: 230, frequency: 50, types: ['C', 'D', 'G'] },
  { code: 'LB', name: 'لبنان', voltage: 230, frequency: 50, types: ['C', 'G'] },
  { code: 'IQ', name: 'العراق', voltage: 230, frequency: 50, types: ['C', 'D', 'G'] },
  { code: 'YE', name: 'اليمن', voltage: 230, frequency: 50, types: ['A', 'D', 'G'] },
  { code: 'SD', name: 'السودان', voltage: 230, frequency: 50, types: ['C', 'D'] },
  { code: 'LY', name: 'ليبيا', voltage: 230, frequency: 50, types: ['C', 'L'] },
  { code: 'TN', name: 'تونس', voltage: 230, frequency: 50, types: ['C', 'E'] },
  { code: 'DZ', name: 'الجزائر', voltage: 230, frequency: 50, types: ['C', 'F'] },
  { code: 'MA', name: 'المغرب', voltage: 220, frequency: 50, types: ['C', 'E'] },
  { code: 'TR', name: 'تركيا', voltage: 230, frequency: 50, types: ['C', 'F'] },
  { code: 'DE', name: 'ألمانيا', voltage: 230, frequency: 50, types: ['C', 'F'] },
  { code: 'FR', name: 'فرنسا', voltage: 230, frequency: 50, types: ['C', 'E'] },
  { code: 'GB', name: 'بريطانيا', voltage: 230, frequency: 50, types: ['G'] },
  { code: 'IT', name: 'إيطاليا', voltage: 230, frequency: 50, types: ['C', 'F', 'L'] },
  { code: 'ES', name: 'إسبانيا', voltage: 230, frequency: 50, types: ['C', 'F'] },
  { code: 'CH', name: 'سويسرا', voltage: 230, frequency: 50, types: ['J'] },
  { code: 'SE', name: 'السويد', voltage: 230, frequency: 50, types: ['C', 'F'] },
  { code: 'NL', name: 'هولندا', voltage: 230, frequency: 50, types: ['C', 'F'] },
  { code: 'RU', name: 'روسيا', voltage: 220, frequency: 50, types: ['C', 'F'] },
  { code: 'US', name: 'أمريكا', voltage: 120, frequency: 60, types: ['A', 'B'] },
  { code: 'CA', name: 'كندا', voltage: 120, frequency: 60, types: ['A', 'B'] },
  { code: 'JP', name: 'اليابان', voltage: 100, frequency: 50, types: ['A', 'B'] },
  { code: 'CN', name: 'الصين', voltage: 220, frequency: 50, types: ['A', 'C', 'I'] },
  { code: 'IN', name: 'الهند', voltage: 230, frequency: 50, types: ['C', 'D', 'M'] },
  { code: 'PK', name: 'باكستان', voltage: 230, frequency: 50, types: ['C', 'D', 'G'] },
  { code: 'BD', name: 'بنغلاديش', voltage: 220, frequency: 50, types: ['C', 'D', 'G'] },
  { code: 'MY', name: 'ماليزيا', voltage: 240, frequency: 50, types: ['G'] },
  { code: 'ID', name: 'إندونيسيا', voltage: 230, frequency: 50, types: ['C', 'F'] },
  { code: 'AU', name: 'أستراليا', voltage: 230, frequency: 50, types: ['I'] }
];

export function getCountry(code) {
  const c = COUNTRIES.find((x) => x.code === String(code));
  if (!c) throw new RangeError('دولة غير معروفة.');
  return c;
}

export function voltageVerdict(country, deviceMinV, deviceMaxV) {
  const lo = Number(deviceMinV), hi = Number(deviceMaxV);
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo <= 0 || hi < lo) {
    throw new RangeError('نطاق جهد الجهاز غير صالح (مثال: 100 و 240).');
  }
  const v = country.voltage;
  const ok = v >= lo && v <= hi;
  const notes = [];
  if (!ok) {
    if (v > hi) notes.push('جهد البلد (' + v + ' فولت) أعلى من حد جهازك (' + hi + '): لا توصله مباشرة — يحتاج محول جهد (Converter)، وبعض الأجهزة الحرارية لا تصلح أصلًا.');
    if (v < lo) notes.push('جهد البلد (' + v + ' فولت) أقل من حد جهازك (' + lo + '): قد يعمل بضعف الأداء أو لا يعمل؛ الشواحن الإلكترونية الحديثة قد تعمل، لكن تحقق من الملصق.');
  }
  if (country.frequency !== HOME.frequency) {
    notes.push('تردد البلد ' + country.frequency + ' هرتز (مصر 50): معظم الشواحن لا تتأثر، لكن الساعات التناظرية وبعض المحركات قد تتغير سرعتها.');
  }
  return { ok, notes };
}

export function adapterNeeded(homeTypes, destTypes) {
  if (!Array.isArray(homeTypes) || !Array.isArray(destTypes) || !homeTypes.length || !destTypes.length) {
    throw new RangeError('قوائم أنواع القوابس غير صالحة.');
  }
  const overlap = homeTypes.some((t) => destTypes.includes(t));
  return { needed: !overlap, shared: homeTypes.filter((t) => destTypes.includes(t)) };
}

export function checkTrip({ destCode, deviceMinV, deviceMaxV }) {
  const country = getCountry(destCode);
  const vv = voltageVerdict(country, deviceMinV, deviceMaxV);
  const ad = adapterNeeded(HOME.types, country.types);
  return {
    country,
    voltageOk: vv.ok,
    adapterNeeded: ad.needed,
    notes: vv.notes,
    verdict: vv.ok && !ad.needed
      ? 'شغّله مباشرة: الجهد مناسب والقابس متوافق.'
      : vv.ok && ad.needed
        ? 'يحتاج محول شكل قابس فقط (Adapter): الجهد مناسب.'
        : 'انتبه: ' + (vv.ok ? 'محول قابس فقط، لكن راجع الملاحظات.' : 'راجع الجهد قبل التوصيل!')
  };
}

export function deviceHint() {
  return [
    'انظر ملصق الشاحن أو الجهاز: سطر يشبه INPUT: 100-240V ~ 50/60Hz.',
    'إن كتب 100-240V فهو «مناسب عالميًا» من حيث الجهد: تحتاج محول شكل قابس فقط.',
    'إن كتب 220-240V فقط فلا توصله في أمريكا أو اليابان (120/100 فولت) إلا بمحول جهد.',
    'أجهزة التسخين (مجفف شعر، مكواة سفر) أشد تأثرًا بالجهد من الشواحن.'
  ];
}

// إطاري — فك رموز جدار الإطار ومقارنة مقاسين، محليًا بلا أي إرسال.
// المرجع (اطلعت عليه 2026-12-24): شرح مؤشر الحمولة ورمز السرعة من ميشلان:
// https://www.michelinman.com/auto/auto-tips-and-advice/tires-101/tire-load-rating-speed-rating
// (مثال ميشلان المؤكد: مؤشر حمولة 91 = 615 كجم)، وشرح Pirelli:
// https://www.pirelli.com/tires/en-us/car/driving-and-tire-tips/how-to-read/tire-load-index
// جداول الحمولة والسرعة قيم معيارية منشورة شائعة؛ قاعدة ±3% لفرق القطر ممارسة شائعة
// وليست تنظيمًا رسميًا. الاستبدال النهائي يراعي دليل سيارتك ولوائح بلدك.

export const LOAD_INDEX = {
  60: 250, 61: 257, 62: 265, 63: 272, 64: 280, 65: 290, 66: 300, 67: 307, 68: 315, 69: 325,
  70: 335, 71: 345, 72: 355, 73: 365, 74: 375, 75: 387, 76: 400, 77: 412, 78: 425, 79: 437,
  80: 450, 81: 462, 82: 475, 83: 487, 84: 500, 85: 515, 86: 530, 87: 545, 88: 560, 89: 580,
  90: 600, 91: 615, 92: 630, 93: 650, 94: 670, 95: 690, 96: 710, 97: 730, 98: 750, 99: 775,
  100: 800, 101: 825, 102: 850, 103: 875, 104: 900, 105: 925, 106: 950, 107: 975, 108: 1000, 109: 1030,
  110: 1060
};

export const SPEED_RATING = {
  L: 120, M: 130, N: 140, P: 150, Q: 160, R: 170, S: 180, T: 190, U: 200, H: 210, V: 240, W: 270, Y: 300
};

export function parseSize(code) {
  const m = /^\s*(\d{3})\s*\/\s*(\d{2})\s*(?:R|Zr|ZR)\s*(\d{2})\s*(\d{2,3})?\s*([A-Za-z])?\s*$/.exec(String(code ?? ''));
  if (!m) throw new RangeError('صيغة غير مفهومة. مثال صحيح: 205/55 R16 91V');
  const width = Number(m[1]);
  const profile = Number(m[2]);
  const rim = Number(m[3]);
  if (profile <= 0 || profile > 100) throw new RangeError('نسبة الارتفاع غير منطقية (1-100).');
  const out = { width, profile, rim, raw: String(code).trim() };
  const li = m[4] !== undefined ? Number(m[4]) : null;
  const sr = m[5] ? m[5].toUpperCase() : null;
  if (li !== null) {
    if (!LOAD_INDEX[li]) throw new RangeError('مؤشر حمولة غير معروف (' + li + '). المدعوم 60-110.');
    out.loadIndex = li;
    out.loadKg = LOAD_INDEX[li];
  }
  if (sr) {
    if (!SPEED_RATING[sr]) throw new RangeError('رمز سرعة غير معروف (' + sr + ').');
    out.speedRating = sr;
    out.speedKmh = SPEED_RATING[sr];
  }
  return out;
}

export function geometry({ width, profile, rim }) {
  const sidewall = Math.round(width * profile / 100 * 100) / 100;
  const diameter = Math.round((rim * 25.4 + 2 * sidewall) * 100) / 100;
  const circumference = Math.round(Math.PI * diameter * 10) / 10;
  const revsPerKm = Math.round(1000000 / circumference * 10) / 10;
  return { sidewall, diameter, circumference, revsPerKm };
}

export function compareSizes(oldCode, newCode) {
  const a = geometry(parseSize(oldCode));
  const b = geometry(parseSize(newCode));
  const diffPct = Math.round((b.diameter - a.diameter) / a.diameter * 1000) / 10;
  const within3 = Math.abs(diffPct) <= 3;
  const notes = [];
  if (!within3) {
    notes.push('فرق القطر ' + diffPct + '% يتجاوز الشائع (±3%): عداد السرعة والمسافة والفراغ سيتأثرون؛ استشر مختصًا.');
  } else if (diffPct !== 0) {
    notes.push('السرعة الفعلية ≈ المؤشرة × ' + (1 + diffPct / 100).toFixed(4) + ' (فرق داخل النطاق الشائع ±3%).');
  }
  return { oldDiameter: a.diameter, newDiameter: b.diameter, diffPct, within3, notes };
}

export function safetyCheck(parsed) {
  if (!parsed.loadIndex || !parsed.speedRating) {
    return { complete: false, notes: ['أكمل قراءة مؤشر الحمولة ورمز السرعة من جدار الإطار (مثال: 91V).'] };
  }
  return {
    complete: true,
    notes: [
      'لا تستبدل إطارًا بمؤشر حمولة أقل أو رمز سرعة أقل من توصية الشركة المصنعة لسيارتك.',
      'الجداول قيم معيارية شائعة؛ دليل سيارتك هو المرجع النهائي للتوصية.',
      'استبدال إطار واحد فقط يفرض غالبًا وضعه في المحور الخلفي مع أقرب إطار من حيث البلى.'
    ]
  };
}

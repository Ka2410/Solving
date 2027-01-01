export const UNITS = {
  'كوب': 'كوب', 'أكواب': 'كوب',
  'ملعقة كبيرة': 'ملعقة كبيرة', 'ملاعق كبيرة': 'ملعقة كبيرة',
  'ملعقة صغيرة': 'ملعقة صغيرة', 'ملاعق صغيرة': 'ملعقة صغيرة',
  'غرام': 'غرام', 'جرام': 'غرام',
  'كيلوغرام': 'كيلوغرام', 'كيلو': 'كيلوغرام', 'كغم': 'كيلوغرام',
  'لتر': 'لتر', 'مل': 'مل',
  'حبة': 'حبة', 'حبات': 'حبة', 'قطعة': 'قطعة', 'قطع': 'قطعة',
};

export const ML_PER_UNIT = { 'كوب': 240, 'ملعقة كبيرة': 15, 'ملعقة صغيرة': 5, 'لتر': 1000, 'مل': 1 };

function toWestern(text) {
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  return String(text).replace(/[٠-٩]/g, ch => String(arabic.indexOf(ch))).replace(/٫/g, '.');
}

export function niceQty(n) {
  const num = Number(n);
  if (!Number.isFinite(num) || num < 0) throw new Error('الكمية يجب أن تكون رقمًا غير سالب.');
  const rounded = Math.round(num * 4) / 4;
  const whole = Math.floor(rounded + 0.000001);
  const frac = Math.round((rounded - whole) * 4);
  const names = { 1: '¼', 2: '½', 3: '¾' };
  if (frac === 0) return String(whole);
  if (whole === 0) return names[frac];
  return String(whole) + names[frac];
}

export function parseIngredient(line) {
  const text = String(line || '').trim().replace(/\s+/g, ' ');
  if (!text) throw new Error('يوجد سطر مكوّنات فارغ؛ احذفه أو اكتب فيه مكوّنًا.');
  const western = toWestern(text);
  const qtyMatch = western.match(/^([0-9]+(?:\.[0-9]+)?)/);
  if (!qtyMatch) throw new Error('السطر لا يبدأ بكمية: ' + text);
  const qty = Number(qtyMatch[1]);
  const rest = western.slice(qtyMatch[1].length).trim();
  const words = rest ? rest.split(' ') : [];
  let unit = '';
  let nameStart = 0;
  if (words.length >= 2 && UNITS[words[0] + ' ' + words[1]]) {
    unit = UNITS[words[0] + ' ' + words[1]];
    nameStart = 2;
  } else if (words.length >= 1 && UNITS[words[0]]) {
    unit = UNITS[words[0]];
    nameStart = 1;
  }
  const name = words.slice(nameStart).join(' ');
  return { qty, unit, name, original: text };
}

export function toMl(qty, unit) {
  const per = ML_PER_UNIT[unit];
  if (!per) return null;
  return Math.round(qty * per * 100) / 100;
}

export function scaleIngredient(ingredient, factor) {
  const scaled = ingredient.qty * factor;
  const isEgg = ingredient.name.indexOf('بيض') !== -1 && ingredient.unit === 'حبة';
  if (isEgg) {
    const whole = Math.max(1, Math.round(scaled));
    return { qtyText: String(whole), unit: ingredient.unit, name: ingredient.name,
      note: 'البيض يُقرَّب لأقرب حبة كاملة.', ml: toMl(whole, ingredient.unit) };
  }
  return { qtyText: niceQty(scaled), unit: ingredient.unit, name: ingredient.name,
    note: '', ml: toMl(scaled, ingredient.unit) };
}

export function buildRecipe(lines, baseServings, targetServings) {
  const base = Number(baseServings), target = Number(targetServings);
  if (!Number.isInteger(base) || base < 1 || base > 100) throw new Error('عدد حصص الوصفة الأصلية يجب أن يكون عددًا صحيحًا بين 1 و100.');
  if (!Number.isInteger(target) || target < 1 || target > 200) throw new Error('عدد الحصص المطلوب يجب أن يكون عددًا صحيحًا بين 1 و200.');
  const list = Array.isArray(lines) ? lines : String(lines).split('\n');
  const clean = list.map(l => String(l).trim()).filter(l => l !== '');
  if (clean.length === 0) throw new Error('اكتب مكوّنًا واحدًا على الأقل.');
  if (clean.length > 40) throw new Error('الحد 40 مكوّنًا؛ قسّم الوصفة على دفعتين.');
  const factor = target / base;
  const items = clean.map(line => {
    const ingredient = parseIngredient(line);
    const scaled = scaleIngredient(ingredient, factor);
    return {
      original: ingredient.original,
      scaledText: (scaled.qtyText + ' ' + scaled.unit + ' ' + scaled.name).trim(),
      note: scaled.note,
      ml: scaled.ml,
    };
  });
  const notes = [];
  if (factor > 3 || factor < 0.34) notes.push('التكبير كبير جدًا؛ أعد الاست privateKeyات وتذوّق التوابيل قبل إضافتها كلها.');
  notes.push('التوابيل والملح والبهارات لا تتضاعف دائمًا؛ ابدأ بثلاثة أرباع الكمية وذق.');
  notes.push('أوقات الطهي لا تتغير بنفس نسبة المقادير؛ راقب الطعام لا الساعة.');
  return { factor: Math.round(factor * 100) / 100, items, notes };
}
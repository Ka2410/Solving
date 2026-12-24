// غاسيل — فك رموز بطاقة العناية بالملابس وشرحها بالعربية، محليًا بلا أي إرسال.
// المرجع (اطلعت عليه 2026-12-24): رموز العناية بالغسيل — ويكيبيديا الإنجليزية
// https://en.wikipedia.org/wiki/Laundry_symbol (نظام GINETEX منذ 1963، والمعايير ISO 3758 وASTM D5489-18)،
// https://store.astm.org/d5489-18r23.html
// الأسر الخمس: الحوض (غسيل)، المثلث (تبييض)، المربع (تجفيف)، المكواة (كيّ)، الدائرة (تنظيف مهني).
// النقاط تعني درجات حرارة متدرجة؛ الخط المائل يشير إلى المنع. التفسير هنا تقريبي تعليمي؛
// القيود الحقيقية تختلف حسب القماش والتشطيب، والبطاقة على الملابس هي المرجع النهائي.

export const FAMILIES = ['tub', 'bleach', 'dry', 'iron', 'care'];

const TUB = {
  '30': { status: 'ok', text: 'اغسل آليًا أو يدويًا بدرجة 30°م كحد أقصى (نقطة واحدة: أقمشة حساسة).' },
  '40': { status: 'ok', text: 'اغسل آليًا أو يدويًا بدرجة 40°م كحد أقصى (نقطتان).' },
  '60': { status: 'ok', text: 'اغسل آليًا بدرجة 60°م كحد أقصى (ثلاث نقاط: قطن أبيض وعمالة منزلية).' },
  '95': { status: 'ok', text: 'اغسل آليًا بدرجة 95°م (غليان: تبييض وتعقيم للقطن المتين فقط).' },
  'hand': { status: 'care', text: 'غسيل يدوي فقط: لا تستخدم الغسالة، واعصر بلطف دون فرك عنيف.' },
  'none': { status: 'no', text: 'لا تغسل بالماء إطلاقًا: يُغسل هذا القماش بطرق مهنية فقط.' }
};

const BLEACH = {
  'any': { status: 'ok', text: 'يمكن استخدام المبيض (كل الأنواع) عند الحاجة.' },
  'nonchlorine': { status: 'care', text: 'مبيض غير كلوري فقط (أكسجيني): لا تستخدم الكلور على هذا القماش.' },
  'none': { status: 'no', text: 'لا تستخدم أي مبيض: الكلور والأكسجين كلاهما محظور.' }
};

const DRY = {
  'tumbleLow': { status: 'ok', text: 'مجفف بمزاوجة منخفضة الحرارة (نقطة واحدة).' },
  'tumbleNormal': { status: 'ok', text: 'مجفف بمزاوجة عادية (نقطتان).' },
  'noTumble': { status: 'no', text: 'لا تجفف بالمجفف الدوار إطلاقًا.' },
  'drip': { status: 'ok', text: 'جفف بالتعليق والتنقيط، بعيدًا عن الشمس المباشرة إن كان القماش ملونًا.' },
  'flat': { status: 'ok', text: 'جفف مفروشًا أفقيًا (الصوف والكنز يحفظان شكلهما هكذا).' }
};

const IRON = {
  'iron1': { status: 'ok', text: 'اكوِ بحرارة منخفضة (نقطة واحدة ≈ 110°م: الألياف الاصطناعية).' },
  'iron2': { status: 'ok', text: 'اكوِ بحرارة متوسطة (نقطتان ≈ 150°م: صوف، حرير، بوليستر).' },
  'iron3': { status: 'ok', text: 'اكوِ بحرارة مرتفعة (ثلاث نقاط ≈ 200°م: قطن وكتان).' },
  'noIron': { status: 'no', text: 'لا تكوِ إطلاقًا (الطباعة والباتيك والألياف الحرارية).' }
};

const CARE = {
  'P': { status: 'care', text: 'تنظيف جاف مهني بمذيب البيركلوروإيثيلين (P) وبمذيفات أخرى عادية.' },
  'F': { status: 'care', text: 'تنظيف جاف بمذيفات هيدروكربونية فقط (F) — حرارة محدودة.' },
  'A': { status: 'ok', text: 'يمكن تنظيفه جافًا بأي مذيب (A).' },
  'W': { status: 'ok', text: 'تنظيف رطب مهني (W): أسلوب لطيف بصابون مائي خاص.' },
  'noDryClean': { status: 'no', text: 'لا تنظيف جاف: امتنع عن المذيبات المهنية تمامًا.' }
};

const TABLES = { tub: TUB, bleach: BLEACH, dry: DRY, iron: IRON, care: CARE };

export function decode(selection) {
  const out = [];
  for (const fam of FAMILIES) {
    const code = selection ? selection[fam] : undefined;
    const table = TABLES[fam];
    if (!code || !table[code]) {
      throw new RangeError('اختيار غير معروف لعائلة الرمز: ' + fam);
    }
    out.push({ family: fam, code, status: table[code].status, text: table[code].text });
  }
  return out;
}

export function summarize(decoded) {
  if (!Array.isArray(decoded) || decoded.length !== FAMILIES.length) {
    throw new RangeError('التفسير يجب أن يغطي الأسر الخمس.');
  }
  const dos = decoded.filter((d) => d.status === 'ok').map((d) => d.text);
  const cares = decoded.filter((d) => d.status === 'care').map((d) => d.text);
  const nos = decoded.filter((d) => d.status === 'no').map((d) => d.text);
  return { dos, cares, nos, allClear: nos.length === 0 };
}

export function cheatSheet() {
  return [
    { family: 'tub', title: 'الحوض = الغسيل', lines: ['أرقام (30/40/60/95) = أقصى درجة حرارة', 'يد في الحوض = غسيل يدوي فقط', 'حوض مشطوب = لا غسيل بالماء'] },
    { family: 'bleach', title: 'المثلث = التبييض', lines: ['مثلث فارغ = مبيض مسموح', 'مثلث بخطين مائلين = غير كلوري فقط', 'مثلث مشطوب = لا مبيض'] },
    { family: 'dry', title: 'المربع = التجفيف', lines: ['دائرة داخل المربع = مجفف (نقاط الحرارة)', 'دائرة مشطوبة = لا مجفف', 'خط أفقي = تعليق، خطان/ثلاثة = فروج أفقي'] },
    { family: 'iron', title: 'المكواة = الكيّ', lines: ['نقطة = 110°م، نقطتان = 150°م، ثلاث = 200°م', 'مكواة مشطوبة = لا كيّ'] },
    { family: 'care', title: 'الدائرة = التنظيف المهني', lines: ['P = بيركلوروإيثيلين، F = هيدروكربونات، A = أي مذيب، W = تنظيف رطب', 'دائرة مشطوبة = لا تنظيف جاف'] }
  ];
}

// غاسِل — فك رموز العناية بالملابس واختبار معرفتك، بلا أي إرسال.
// المعاني وفق رموز العناية المعيارية (ASTM D5489 / GINETEX) كما تشرحها أدلة المنظمات الصناعية.
// المراجع (اطلعت عليها 2026-12-22): أدلة GINETEX/ASTM المعلنة، واستطلاعات الالتباس (Express/Smart Energy GB 2023، Laundry and Cleaning News).

export const SYMBOLS = {
  wash30:    { cat: 'wash',     meaning: 'غسيل آلي بدرجة حرارة لا تتجاوز 30°', warn: 'الحرارة الأعلى قد تقلّص النسيج' },
  wash40:    { cat: 'wash',     meaning: 'غسيل آلي بدرجة حرارة لا تتجاوز 40°', warn: '' },
  washHand:  { cat: 'wash',     meaning: 'غسيل يدوي فقط بدرجة لا تتجاوز 40°', warn: 'لا تستخدم الغسالة الآلية' },
  washNo:    { cat: 'wash',     meaning: 'لا يُغسل — تنظيف جاف فقط', warn: 'أي غسيل منزلي قد يتلف القطعة' },
  bleachYes: { cat: 'bleach',   meaning: 'يمكن استخدام المبيّض', warn: '' },
  bleachNon: { cat: 'bleach',   meaning: 'مبيّض غير كلوري (أوكسجيني) فقط', warn: 'تجنّب المبيّض الكلوري' },
  bleachNo:  { cat: 'bleach',   meaning: 'ممنوع المبيّض نهائيًا', warn: 'المبيّض يبهت اللون أو يتلف النسيج' },
  tumbleLow: { cat: 'tumble',   meaning: 'مجفف بمحرّر منخفض الحرارة', warn: '' },
  tumbleNo:  { cat: 'tumble',   meaning: 'ممنوع المجفف', warn: 'جفّف بالهواء لتجنب الانكماش' },
  ironLow:   { cat: 'iron',     meaning: 'كيّ بحرارة منخفضة (حتى 110°)', warn: '' },
  ironNo:    { cat: 'iron',     meaning: 'ممنوع الكيّ', warn: 'الحرارة تُتلف الألياف أو الطبعات' },
  dryclean:  { cat: 'dryclean', meaning: 'تنظيف جاف احترافي', warn: '' },
  drycleanNo:{ cat: 'dryclean', meaning: 'ممنوع التنظيف الجاف', warn: '' }
};

export function lookup(id) {
  const s = SYMBOLS[id];
  if (!s) throw new RangeError('رمز غير معروف: ' + id);
  return { id, ...s };
}

export function listByCat(cat) {
  return Object.entries(SYMBOLS).filter(([, s]) => s.cat === cat).map(([id]) => id);
}

export function scoreQuiz(answers) {
  let ok = 0, total = 0;
  for (const [id, guess] of Object.entries(answers)) {
    total++;
    try { if (lookup(id).meaning === String(guess)) ok++; } catch (e) { /* رمز غير معروف يُحسب خطأ */ }
  }
  return { ok, total, pct: total > 0 ? Math.round(ok / total * 100) : 0 };
}

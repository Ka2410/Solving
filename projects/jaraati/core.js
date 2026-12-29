// جرعاتي (Jaraati) — بطاقة مواعيد الدواء القابلة للطباعة
// النص والتحليل من إدخال المستخدم فقط؛ الأداة لا تنصح بجرعة ولا بدائل دوائية (إرشاد الالتزام الدوائي: WHO 2003 — التزام ~50% في الأمراض المزمنة)
const FOOD_MODES = { 'مع الطعام': 'food', 'بعد الطعام': 'food', 'قبل الطعام': 'empty', 'على معدة فارغة': 'empty', 'بدون شرط': 'any' };
const FOOD_LABELS = { food: 'مع الطعام', empty: 'على معدة فارغة', any: 'بلا شرط طعام' };

function parseTime(t) {
  const s = String(t || '').trim();
  const m = s.match(/^([01]?\d|2[0-3]):([0-5]?\d)$/);
  if (!m) throw new RangeError('وقت غير صالح: «' + s + '» — استخدم صيغة ساعة:دقيقة مثل 08:30');
  return String(Number(m[1])).padStart(2, '0') + ':' + String(Number(m[2])).padStart(2, '0');
}

function parseMedLine(line) {
  const raw = String(line || '').trim();
  if (!raw) throw new RangeError('يوجد سطر فارغ أو غير مكتمل');
  const parts = raw.split('|').map((p) => p.trim());
  if (parts.length < 3) throw new RangeError('كل سطر يحتاج: الاسم | الجرعة | الأوقات مفصولة بفواصل');
  const [name, dose, timesRaw, foodRaw] = parts;
  if (!name || name.length > 60) throw new RangeError('اسم الدواء مطلوب (60 حرفًا كحد أقصى)');
  if (!dose || dose.length > 40) throw new RangeError('الجرعة مطلوبة كما وصفها الطبيب (مثال: حبة 500 مجم)');
  const times = timesRaw.split(/[،,]/).map(parseTime);
  if (times.length < 1 || times.length > 6) throw new RangeError('من وقت واحد إلى ستة أوقات لكل دواء');
  if (new Set(times).size !== times.length) throw new RangeError('أوقات مكررة في «' + name + '»');
  let food = 'any';
  if (foodRaw) {
    const f = Object.keys(FOOD_MODES).find((k) => foodRaw.includes(k));
    if (!f) throw new RangeError('شرط الطعام غير مفهوم: استخدم «مع الطعام» أو «على معدة فارغة» أو «بدون شرط»');
    food = FOOD_MODES[f];
  }
  return { name, dose, times, food };
}

function parseMeds(text) {
  const lines = String(text || '').split(/\n+/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 1) throw new RangeError('أدخل دواءً واحدًا على الأقل');
  if (lines.length > 12) throw new RangeError('12 دواءً كحد أقصى للبطاقة');
  return lines.map(parseMedLine);
}

function buildSchedule(text) {
  const meds = parseMeds(text);
  const map = new Map();
  for (const med of meds) {
    for (const t of med.times) {
      if (!map.has(t)) map.set(t, []);
      map.get(t).push({ name: med.name, dose: med.dose, food: med.food });
    }
  }
  const slots = [...map.keys()].sort().map((t) => ({ time: t, items: map.get(t) }));
  return { slots, medCount: meds.length, doseCount: slots.reduce((a, s) => a + s.items.length, 0) };
}

function missedDoseNote() {
  return 'إذا فاتت جرعة: القاعدة الشائعة في أغلب النشرات هي أخذها عند التذكر ما لم يقترب موعد الجرعة التالية، ولا تضاعف الجرعة أبدًا. لكن نشرة دوائك أنت هي المرجع — إن وُجد اختلاف اتبعها أو اسأل طبيبك أو الصيدلي.';
}

export { parseMedLine, parseMeds, buildSchedule, missedDoseNote, FOOD_LABELS };

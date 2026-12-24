// مخزني — كم يبقى الطعام في الثلاجة والفريزر؟ محليًا بلا أي إرسال.
// المرجع (اطلعت عليه 2026-12-24): USDA FoodKeeper (خدمة السلامة الغذائية FSIS بالتعاون مع كورنيل وFMI) —
// دليل تخزين الطعام الرسمي الأمريكي: https://www.foodsafety.gov/keep-food-safe/foodkeeper-app
// ونموذج مطبوع: https://ifdaonline.org/wp-content/uploads/2024/02/food-keeper-2015-pdf.pdf
// القيم المدمجة مجموعة مختارة من أصناف المطبخ العربي الشائعة، مقربة إلى رقم واحد توجيهي
// (الأصل غالبًا مدى)، وهي دلالة جودة وليست فحص سلامة لقطعة معينة. عيار الارتياب: «إذا شكت فيه فارمه».
// الثلاجة المفترضة ≤ 4°م والفريزر ≤ -18°م.

export const ITEMS = [
  { name: 'دجاج نيء', category: 'لحوم', fridgeDays: 2, freezerMonths: 9, note: 'قطع الدجاج النيئة يوم إلى يومين (الأصل مدى 1-2).' },
  { name: 'لحم مفروم نيء', category: 'لحوم', fridgeDays: 2, freezerMonths: 4, note: 'مدى الأصل 1-2 يوم؛ فريزر 3-4 شهور.' },
  { name: 'لحم مطبوخ', category: 'لحوم', fridgeDays: 4, freezerMonths: 3, note: 'القاعدة الأمريكية العامة للأطباق المطبوخة: 3-4 أيام.' },
  { name: 'كفتة نيئة', category: 'لحوم', fridgeDays: 2, freezerMonths: 4, note: 'كاللحم المفروم النيء: 1-2 يوم.' },
  { name: 'سمك أبيض نيء', category: 'لحوم', fridgeDays: 2, freezerMonths: 6, note: 'السمك قصير العمر جدًا؛ الفريزر يحفظ الجودة شهورًا.' },
  { name: 'فراخ مشوية مطبوخة', category: 'لحوم', fridgeDays: 4, freezerMonths: 3, note: 'أطباق دجاج مطبوخة: 3-4 أيام.' },
  { name: 'بيض طازج', category: 'ألبان', fridgeDays: 28, freezerMonths: 0, note: 'الأصل 3-5 أسابيع في الثلاجة.' },
  { name: 'بيض مسلوق', category: 'ألبان', fridgeDays: 7, freezerMonths: 0, note: 'المسلوق أقصر عمرًا من الطازج: نحو أسبوع.' },
  { name: 'لبن طازج', category: 'ألبان', fridgeDays: 7, freezerMonths: 3, note: 'الأصل نحو أسبوع بعد الفتح؛ التجميع يفصل الطبقية.' },
  { name: 'زبادي', category: 'ألبان', fridgeDays: 10, freezerMonths: 0, note: 'الأصل 1-2 أسبوع حسب تاريخ الإنتاج.' },
  { name: 'جبن أبيض/قريش', category: 'ألبان', fridgeDays: 10, freezerMonths: 0, note: 'الأجبان الطرية أسبوعان تقريبًا؛ لا تُجمد جيدًا.' },
  { name: 'جبن صلب (رومي)', category: 'ألبان', fridgeDays: 42, freezerMonths: 6, note: 'الأصل 3-6 أسابيع بعد الفتح؛ يُبرَد مبشورًا في الفريزر.' },
  { name: 'أرز مطبوخ', category: 'أطباق', fridgeDays: 4, freezerMonths: 1, note: 'خطر بكيلوس سيريوس إذا بقي ساعات خارج الثلاجة؛ برّده سريعًا.' },
  { name: 'شوربة/عدس مطبوخ', category: 'أطباق', fridgeDays: 4, freezerMonths: 3, note: 'الحساء واليخنات: 3-4 أيام، وفريزر 2-3 شهور.' },
  { name: 'خضار مطبوخة', category: 'أطباق', fridgeDays: 4, freezerMonths: 2, note: 'القاعدة العامة 3-4 أيام.' },
  { name: 'فول مدمس مطبوخ', category: 'أطباق', fridgeDays: 4, freezerMonths: 2, note: 'كالطبق المطبوخ العام.' },
  { name: 'عصير طازج', category: 'مشروبات', fridgeDays: 3, freezerMonths: 0, note: 'العصير الطازج غير المبستر أقصر عمرًا من المعلب.' },
  { name: 'مايونيز مفتوح', category: 'معلبات', fridgeDays: 75, freezerMonths: 0, note: 'الأصل 2-3 شهور بعد الفتح.' },
  { name: 'صلصة طماطم مفتوحة', category: 'معلبات', fridgeDays: 6, freezerMonths: 2, note: 'الأصل 5-7 أيام بعد الفتح.' },
  { name: 'خبز', category: 'أساسيات', fridgeDays: 0, freezerMonths: 3, note: 'الخبز في الثلاجة يشتّته؛ احفظه بالفريزر (نحو 3 شهور جودة).' },
  { name: 'بطاطس', category: 'خضار', fridgeDays: 0, freezerMonths: 0, note: 'لا تُبرَّد: النشا يتحول سكرًا؛ مكان بارد معتم 3-5 أسابيع.' },
  { name: 'بصل', category: 'خضار', fridgeDays: 0, freezerMonths: 0, note: 'مكان جاف مهوّى 2-4 أسابيع؛ الثلاجة ترطبه.' },
  { name: 'ثوم', category: 'خضار', fridgeDays: 0, freezerMonths: 0, note: 'رأس كامل: نحو 3 أشهر جافة؛ الثلاجة تنبّته للإنبات.' },
  { name: 'طماطم', category: 'خضار', fridgeDays: 7, freezerMonths: 2, note: 'تنضج خارجًا (2-4 أيام) ثم ثلاجة نحو أسبوع؛ النكهة تتراجع بالتبريد.' },
  { name: 'ليمون', category: 'خضار', fridgeDays: 25, freezerMonths: 0, note: 'الأصل 3-4 أسابيع في درج الثلاجة.' },
  { name: 'تفاح', category: 'خضار', fridgeDays: 35, freezerMonths: 0, note: 'الأصل 4-6 أسابيع مبرّدًا.' },
  { name: 'موز', category: 'خضار', fridgeDays: 5, freezerMonths: 3, note: 'ينضج خارجًا ثم يُبرَّد (القشرة تسودّ ولا يتلف اللب).' }
];

export function findItem(query) {
  const q = String(query ?? '').trim();
  if (!q) throw new RangeError('اكتب اسم صنف.');
  const exact = ITEMS.find((i) => i.name === q);
  if (exact) return [exact];
  const partial = ITEMS.filter((i) => i.name.includes(q));
  return partial;
}

export function parseISO(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso ?? ''))) throw new RangeError('التاريخ بصيغة YYYY-MM-DD.');
  const d = new Date(iso + 'T00:00:00Z');
  if (Number.isNaN(d.getTime())) throw new RangeError('تاريخ غير صالح.');
  return d;
}

export function daysElapsed(fromISO, todayISO) {
  const a = parseISO(fromISO), b = parseISO(todayISO);
  const diff = Math.round((b - a) / 86400000);
  if (diff < 0) throw new RangeError('التاريخ في المستقبل؟ تأكد من التاريخ.');
  return diff;
}

export function storageStatus(item, dateISO, todayISO) {
  if (!item || typeof item.fridgeDays !== 'number') throw new RangeError('صنف غير صالح.');
  const elapsed = daysElapsed(dateISO, todayISO);
  if (item.fridgeDays === 0) {
    return { elapsed, verdict: item.freezerMonths ? 'لا ثلاجة' : 'لا ثلاجة', daysLeft: null, message: item.note };
  }
  const daysLeft = item.fridgeDays - elapsed;
  let verdict, message;
  if (daysLeft > 1) { verdict = 'جيد'; message = 'متبقٍ نحو ' + daysLeft + ' يومًا في الثلاجة (≤4°م).'; }
  else if (daysLeft === 1 || daysLeft === 0) { verdict = 'استهلك اليوم'; message = 'آخر يوم موصى به — استهلكه اليوم أو جمّده (فريزر ≤ -18°م).'; }
  else { verdict = 'تجاوز التوصية'; message = 'تجاوز التوصية بـ' + Math.abs(daysLeft) + ' يومًا. الجودة لا سلامة: إن شككت فارمه.'; }
  return { elapsed, verdict, daysLeft, message, freezerMonths: item.freezerMonths || 0 };
}

export function categories() {
  return [...new Set(ITEMS.map((i) => i.category))];
}

export function storageRules() {
  return [
    'برّد الطبخ الساخن خلال ساعتين (ساعة إذا حرارة الجو عالية) قبل وضعه في الثلاجة.',
    'ثبّت الثلاجة على 4°م أو أقل، والفريزر على -18°م أو أقل.',
    'الأيام هنا دلالة جودة من دليل USDA، لا فحص لقطعتك: الرائحة أو الطبقية أو الشك تعني الإتلاف.',
    'التجميع يوقف نمو البكتيريا لكنه لا يصلح ما تلف: جمّد الطعام وهو طازج.',
    'أعد تسخين بقايا الطعام حتى الغليان (74°م في عمق الطبق).'
  ];
}

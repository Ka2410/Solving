export const RED_FLAGS = Object.freeze([
  Object.freeze({ id: "pay-before-view", category: "الدفع", weight: 3, label: "يطلب عربونًا أو دفعة قبل أن ترى الوحدة", advice: "ارفض الدفع قبل معاينة ميدانية وتأكيد الملكية أو وكالة موثقة." }),
  Object.freeze({ id: "below-market", category: "الإعلان", weight: 3, label: "السعر أقل بوضوح من سعر الوحدات المشابهة في المنطقة", advice: "قارن مع 3-5 إعلانات مشابهة؛ السعر المنخفض غير المبرر أشهر طُعم." }),
  Object.freeze({ id: "no-viewing", category: "المعاينة", weight: 3, label: "يستعجل ويضغط («في ناس تانية مهتمة، ادفع النهاردة»)", advice: "الاستعجال المتعمد وسيلة ضغط؛ خذ وقتك وتحقق." }),
  Object.freeze({ id: "wire-transfer", category: "الدفع", weight: 3, label: "يطلب تحويلًا لمحفظة إلكترونية أو حساب شخصي بلا إيصال", advice: "ادفع بوسيلة موثقة مع إيصال، ويفضل بعد توقيع العقد." }),
  Object.freeze({ id: "no-contract", category: "العقد", weight: 2, label: "يتجنب العقد المكتوب أو «العقد بعدين»", advice: "لا تسكن بلا عقد مكتوب تقرأه كاملًا قبل التوقيع." }),
  Object.freeze({ id: "diff-contact", category: "الإعلان", weight: 2, label: "صور الإعلان منقولة ولا يتطابق رقم التواصل مع مصدر واحد", advice: "ابحث عن الصور واسم المالك؛ تكرار الإعلان بأرقام مختلفة مؤشر احتيال." }),
  Object.freeze({ id: "no-receipt", category: "العقد", weight: 2, label: "لا يقدم إيصالًا بالعربون أو الإيجار", advice: "اطلب إيصالًا مكتوبًا لكل دفعة." }),
  Object.freeze({ id: "keys-first", category: "المعاينة", weight: 2, label: "يعرض تسليم المفاتيح قبل توقيع أي ورق", advice: "التسليم يكون بعد العقد والدفع المتفق عليه فقط." }),
  Object.freeze({ id: "agent-fee-vague", category: "الدفع", weight: 1, label: "عمولة الوسيط غير واضحة أو تُطلب نقدًا بلا فاتورة", advice: "ثبّت قيمة العمولة ومسؤولية دفعها كتابيًا." }),
]);

export const WALK_CHECKLIST = Object.freeze([
  Object.freeze({ id: "water", group: "المياه والحمام", label: "افتح الحنفيات واتأكد من ضغط الماء والتصريف والسخان" }),
  Object.freeze({ id: "electric", group: "الكهرباء", label: "جرب المفاتيح والمآخذ وشاهد عداد الكهرباء ونوعه (دفع مسبق/فاتورة)" }),
  Object.freeze({ id: "internet", group: "الاتصالات", label: "اسأل عن تغطية الإنترنت وشركات المتاحة في المنطقة" }),
  Object.freeze({ id: "leaks", group: "البناء", label: "افحص الأسقف والحوائط لرطوبة أو تسريبات وصوت الجيران" }),
  Object.freeze({ id: "windows", group: "البناء", label: "افتح الشبابيك وتأكد من إغلاقها والأمان وقلة الضوضاء" }),
  Object.freeze({ id: "safety", group: "السلامة", label: "مخارج الطوارئ، الدرج، إضاءة المدخل، وحالة السطح" }),
  Object.freeze({ id: "neighbors", group: "المحيط", label: "اسأل جيران الطابق عن المشاكل المتكررة والمواسير والفواتير" }),
  Object.freeze({ id: "bills", group: "التفاصيل", label: "من يدفع الكهرباء والماء والغاز والنت؟ اسأل بالأرقام" }),
  Object.freeze({ id: "commute", group: "المحيط", label: "جرب مسار المواصلات من الوحدة إلى عملك/مكان دراستك في وقت ذروة" }),
  Object.freeze({ id: "contract-items", group: "العقد", label: "اقرأ مدة العقد، شروط الخروج، الزيادة السنوية، وبند التأمين" }),
]);

export function assessRedFlags(answers) {
  if (!answers || typeof answers !== "object") throw new TypeError("الإجابات يجب أن تكون كائنًا.");
  const triggered = [];
  let score = 0;
  for (const flag of RED_FLAGS) {
    if (answers[flag.id] === true) {
      score += flag.weight;
      triggered.push(flag);
    }
  }
  if (!Number.isSafeInteger(score)) throw new RangeError("النتيجة كبيرة جدًا.");
  const level = score >= 4 ? "high" : score >= 2 ? "medium" : "low";
  return { score, level, triggered, maxScore: RED_FLAGS.reduce((s, f) => s + f.weight, 0) };
}

export const LEVEL_NOTES = Object.freeze({
  low: "لا مؤشرات ثقيلة ظاهرة — أكمل قائمة الفحص الميداني وراجع العقد.",
  medium: "مؤشرات مقلقة — تحقق إضافي قبل أي دفعة: معاينة، تحقق ملكية، وسعر السوق.",
  high: "مؤشرات ثقيلة متعددة — توقف قبل الدفع؛ هذه النمطية مشابهة لحالات نصب موثقة.",
});

const METRIC_WEIGHTS = Object.freeze({ rent: 0.4, commute: 0.3, condition: 0.3 });

export function compareUnits(units) {
  if (!Array.isArray(units) || units.length === 0) throw new TypeError("أضف وحدة واحدة على الأقل للمقارنة.");
  if (units.length > 12) throw new RangeError("أقصى عدد وحدات للمقارنة 12.");
  const seen = new Set();
  const clean = units.map((u, i) => {
    const name = String(u?.name ?? "").trim().slice(0, 60);
    if (!name) throw new TypeError("اسم الوحدة رقم " + (i + 1) + " مطلوب.");
    if (seen.has(name)) throw new TypeError("أسماء الوحدات يجب أن تكون فريدة: " + name);
    seen.add(name);
    const rent = toNonNegativeInt(u.rent, "إيجار «" + name + "»", 1e7);
    const deposit = toNonNegativeInt(u.deposit, "تأمين «" + name + "»", 1e8);
    const commute = toNonNegativeInt(u.commute, "زمن الوصول «" + name + "»", 600);
    const condition = toNonNegativeInt(u.condition, "حالة «" + name + "»", 5);
    if (rent <= 0) throw new RangeError("إيجار «" + name + "» يجب أن يكون أكبر من صفر.");
    if (condition < 1 || condition > 5) throw new RangeError("الحالة من 1 إلى 5.");
    return { name, rent, deposit, commute, condition };
  });
  const minRent = Math.min(...clean.map(u => u.rent));
  const minCommute = Math.min(...clean.map(u => u.commute));
  const rows = clean.map(u => {
    const rentScore = Math.round((minRent / u.rent) * 100);
    const commuteScore = Math.round((minCommute / Math.max(u.commute, 1)) * 100);
    const conditionScore = u.condition * 20;
    const total = Math.round(rentScore * METRIC_WEIGHTS.rent + commuteScore * METRIC_WEIGHTS.commute + conditionScore * METRIC_WEIGHTS.condition);
    return { name: u.name, rent: u.rent, deposit: u.deposit, commute: u.commute, condition: u.condition, depositMonths: Math.round((u.deposit / u.rent) * 100) / 100, rentScore, commuteScore, conditionScore, total };
  });
  rows.sort((a, b) => b.total - a.total || a.rent - b.rent);
  return { rows, weights: METRIC_WEIGHTS };
}

function toNonNegativeInt(value, label, max) {
  const n = typeof value === "number" ? value : Number(String(value ?? "").trim().replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660)));
  if (!Number.isFinite(n) || n < 0 || n > max) throw new RangeError(label + " قيمة غير صالحة.");
  return Math.round(n);
}

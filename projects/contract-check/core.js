// Work-contract rights checklist per Egypt Labor Law 14/2025 (effective Sep 1, 2025).
// Pure logic: takes factual answers about a contract, returns per-item status.
// NOT legal advice: it flags gaps to check, not court conclusions.

export const ITEMS = Object.freeze([
  {
    id: "written",
    title: "عقد مكتوب بالعربية منذ أول يوم عمل",
    law: "القانون 14/2025: العقد الفردي يُكتب بالعربية ويحرَّر بعدد كافٍ من النسخ منذ بدء العمل.",
    check: (a) => {
      if (a.written === false) return { status: "violation", message: "لا يوجد عقد مكتوب: مخالفة صريحة. اطلب عقدًا مكتوبًا فورًا واحتفظ بنسختك." };
      if (a.written === "oral") return { status: "violation", message: "اتفاق شفهي فقط: ليس عقدًا قانونيًا مكتوبًا. اطلب التوثيق الكتابي." };
      return { status: "ok", message: "يوجد عقد مكتوب." };
    },
  },
  {
    id: "copies",
    title: "نسخ العقد كافية ومسلَّمة",
    law: "القانون 14/2025: يُحرَّر العقد بعدة نسخ، ومنها نسخة للعامل ونسخة لمكتب العمل.",
    check: (a) => {
      const n = Number(a.copies);
      if (!Number.isFinite(n) || n < 1) return { status: "warning", message: "عدد النسخ غير محدد أو صفر: تأكد من استلام نسختك الموقعة." };
      if (n < 3) return { status: "warning", message: "نسخ أقل من المتوقع (تُحرَّر نسخ للعامل وصاحب العمل ومكتب العمل). تأكد من وجود نسخة بخط يدك." };
      return { status: "ok", message: "النسخ كافية." };
    },
  },
  {
    id: "probation",
    title: "فترة التجربة 3 أشهر كحد أقصى ولمرة واحدة",
    law: "القانون 14/2025: فترة التجربة لا تتجاوز 3 أشهر ولا يُعاد اشتراطها أكثر من مرة مع نفس العامل.",
    check: (a) => {
      const m = Number(a.probationMonths);
      if (!Number.isFinite(m)) return { status: "warning", message: "فترة التجربة غير محددة في إجاباتك." };
      if (m > 3) return { status: "violation", message: "فترة تجربة أكبر من 3 أشهر: مخالفة. الحد الأقصى 3 أشهر." };
      if (a.probationUsedBefore === true && m > 0) return { status: "violation", message: "تجربة ثانية مع نفس العامل: لا يجوز اشتراطها أكثر من مرة." };
      return { status: "ok", message: "فترة التجربة سليمة." };
    },
  },
  {
    id: "raise",
    title: "علاوة سنوية لا تقل عن 3% من أجر التأمينات",
    law: "القانون 14/2025: علاوة سنوية لا تقل عن 3% من الأجر الذي تُحتسب عليه اشتراكات التأمينات.",
    check: (a) => {
      const r = Number(a.raisePercent);
      if (!Number.isFinite(r)) return { status: "warning", message: "نسبة العلاوة غير محددة في إجاباتك." };
      if (r < 3) return { status: "violation", message: "علاوة أقل من 3%: مخالفة للحد الأدنى القانوني." };
      return { status: "ok", message: "العلاوة ضمن الحد الأدنى أو أعلى." };
    },
  },
  {
    id: "hours",
    title: "ساعات العمل حتى 8 يوميًا و48 أسبوعيًا",
    law: "القانون 14/2025: 8 ساعات يوميًا و48 أسبوعيًا كحد أقصى (مع استثناءات لفترات الصيام في جهات العمل التي تحددها).",
    check: (a) => {
      const d = Number(a.dailyHours);
      const w = Number(a.weeklyHours);
      if (!Number.isFinite(d) || !Number.isFinite(w)) return { status: "warning", message: "ساعات العمل غير محددة في إجاباتك." };
      if (d > 8 || w > 48) return { status: "violation", message: "ساعات تفوق الحد القانوني (8 يوميًا / 48 أسبوعيًا): ما فوقه عمل إضافي بأجر مميز." };
      return { status: "ok", message: "الساعات ضمن الحدود." };
    },
  },
  {
    id: "rest",
    title: "راحة أسبوعية بأجر لا تقل عن يوم",
    law: "القانون 14/2025: يوم راحة أسبوعي بأجر لا يقل عن يوم واحد، ويوم الدين لمن تتناسب طبيعته مع ذلك.",
    check: (a) => {
      if (a.paidWeeklyRest === false) return { status: "violation", message: "لا راحة أسبوعية بأجر: مخالفة." };
      if (a.paidWeeklyRest === true) return { status: "ok", message: "الراحة الأسبوعية سليمة." };
      return { status: "warning", message: "الراحة الأسبوعية غير محددة في إجاباتك." };
    },
  },
  {
    id: "wage",
    title: "الأجر يُدفع بالعملة المصرية وبصورة نظامية",
    law: "القانون 14/2025: الأجر جزء أساسي من العقد يُحدَّد بالعملة المصرية، مع صور دفع نظامية (وظيفي/قطعة/انتاج) وأسابيع لا تُحتسب فيها.",
    check: (a) => {
      if (a.wageInForeignCurrency === true) return { status: "violation", message: "الأجر بعملة أجنبية: العقد يجب أن يحدد الأجر بالعملة المصرية." };
      if (a.wageDefined === false) return { status: "warning", message: "الأجر غير محدد كتابةً في العقد: أبطل ثغرة، اطلب تحديده بالتفصيل." };
      return { status: "ok", message: "الأجر محدد." };
    },
  },
  {
    id: "leave",
    title: "رخص سنوية بدوام أجر منذ أول سنة",
    law: "القانون 14/2025: العامل له رخصة سنوية بدوام أجر، وحدودها تزيد بالخدمة الطويلة أو كبر السن، مع رخص اضطرارية وإجازات محددة بالقانون.",
    check: (a) => {
      if (a.annualLeaveGranted === false) return { status: "violation", message: "لا رخصة سنوية بدوام أجر: مخالفة. الحد الأدنى والزيادات محددة في القانون (المادة 124)." };
      if (a.annualLeaveGranted === true) return { status: "ok", message: "الرخصة السنوية منصوص عليها." };
      return { status: "warning", message: "الرخصة السنوية غير محددة في إجاباتك." };
    },
  },
]);

export function bool(value, label) {
  if (value === true || value === false) return value;
  throw new TypeError(label + " يجب أن يكون نعم/لا.");
}

// answers: { written: true|false|"oral", copies: number, probationMonths: number|null,
//   probationUsedBefore: bool, raisePercent: number|null, dailyHours, weeklyHours,
//   paidWeeklyRest: bool|null, wageDefined: bool, wageInForeignCurrency: bool,
//   annualLeaveGranted: bool|null }
export function checkContract(answers) {
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) throw new TypeError("الإجابات يجب أن تكون كائنًا.");
  const results = ITEMS.map((item) => {
    let r;
    try {
      r = item.check(answers);
    } catch (err) {
      r = { status: "warning", message: "تعذر التحقق من هذا البند: " + err.message };
    }
    return { id: item.id, title: item.title, law: item.law, status: r.status, message: r.message };
  });
  const counts = { violation: 0, warning: 0, ok: 0 };
  for (const r of results) counts[r.status] += 1;
  const score = Math.round((counts.ok / results.length) * 100);
  return { results, counts, score };
}

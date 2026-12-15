export const EXIT_REASONS = Object.freeze([
  { id: "resignation", label: "استقالة (م.167)" },
  { id: "unfair_dismissal", label: "إنهاء غير محدد المدة بلا مبرر مشروع (م.165)" },
  { id: "notice", label: "إنهاء بدون إخطار أو قبل انتهاء المهلة (م.164)" },
  { id: "fixed_term_end", label: "إنهاء صاحب العمل عقدًا محدد المدة (م.154)" },
  { id: "economic", label: "إنهاء لأسباب اقتصادية (م.241)" },
  { id: "post60", label: "عمل بعد سن الستين دون حق تأميني (م.172)" },
  { id: "death", label: "وفاة العامل أثناء الخدمة (م.169)" },
]);

export function positiveNumber(value, label, { min = 0, max = 10000000, allowZero = false } = {}) {
  const normalized = typeof value === "number" ? value : Number(String(value ?? "").trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)));
  if (!Number.isFinite(normalized) || (allowZero ? normalized < 0 : normalized <= 0) || normalized > max) {
    throw new RangeError(label + " يجب أن يكون رقمًا بين " + min + " و " + max + ".");
  }
  return normalized;
}

export function dailyWage(monthlyWage) {
  return (monthlyWage * 12) / 365;
}

// Itemized dues per Law 14/2025 by exit reason. Returns {items, total}.
export function computeDues({ reason, monthlyWage, years, leaveDays = 0, noticeMonths = 0 }) {
  const wage = positiveNumber(monthlyWage, "آخر أجر شهري", { max: 10000000 });
  const service = positiveNumber(years, "سنوات الخدمة", { min: 0, max: 50, allowZero: true });
  const leave = positiveNumber(leaveDays, "رصيد الإجازات", { min: 0, max: 365, allowZero: true });
  const notice = positiveNumber(noticeMonths, "أشهر المهلة", { min: 0, max: 3, allowZero: true });
  const REASONS = EXIT_REASONS.map((r) => r.id);
  if (!REASONS.includes(reason)) throw new TypeError("سبب الخروج غير معروف.");
  const items = [];
  const leaveValue = Math.round(leave * dailyWage(wage));
  if (leaveValue > 0) items.push({ article: "م.125", label: "تعويض رصيد الإجازات (" + leave + " يومًا)", amount: leaveValue });
  if (reason === "unfair_dismissal") {
    items.push({ article: "م.165", label: "تعويض الفصل التعسفي (شهران لكل سنة)", amount: Math.round(service * 2 * wage) });
    if (notice > 0) items.push({ article: "م.164", label: "أجر المهلة غير المصروفة (" + notice + " شهر)", amount: Math.round(notice * wage) });
  } else if (reason === "notice") {
    items.push({ article: "م.164", label: "أجر المهلة أو الجزء الباقي منها", amount: Math.round(Math.max(notice, 0.5) * wage) });
  } else if (reason === "fixed_term_end") {
    items.push({ article: "م.154", label: "مكافأة إنهاء العقد المحدد (شهر لكل سنة)", amount: Math.round(service * wage) });
  } else if (reason === "economic") {
    const first = Math.min(service, 5);
    const rest = Math.max(service - 5, 0);
    items.push({ article: "م.241", label: "تعويض الإنهاء الاقتصادي (أول 5 سنوات شهر/سنة)", amount: Math.round(first * wage) });
    if (rest > 0) items.push({ article: "م.241", label: "تعويض الإنهاء الاقتصادي (ما بعد 5 سنوات شهر ونصف/سنة)", amount: Math.round(rest * 1.5 * wage) });
  } else if (reason === "post60") {
    const first = Math.min(service, 5);
    const rest = Math.max(service - 5, 0);
    items.push({ article: "م.172", label: "مكافأة نهاية الخدمة (نص شهر × أول 5 سنوات)", amount: Math.round(first * 0.5 * wage) });
    if (rest > 0) items.push({ article: "م.172", label: "مكافأة نهاية الخدمة (شهر × ما بعد 5 سنوات)", amount: Math.round(rest * wage) });
  } else if (reason === "death") {
    items.push({ article: "م.169", label: "مصاريف الجنازة (أجر شهرين، بحد أدنى 1,000 ج)", amount: Math.max(Math.round(wage * 2), 1000) });
  }
  const total = items.reduce((sum, i) => sum + i.amount, 0);
  const notes = [];
  if (reason === "resignation" && leaveValue === 0) notes.push("المستقيل لا تُستحق له مكافأة نهاية خدمة وفق م.167؛ ما يُستحق هو أجر أيام العمل ورصيد الإجازات فقط.");
  notes.push("«آخر أجر» في تعريف القانون (م.1) يشمل الأساسي والمتغير (عمولات وبدلات)؛ الأساسي وحده قد يقلل الرقم.");
  if (!Number.isInteger(service)) notes.push("سنوات الخدمة العشرية قُسّمت على نسبة السنة؛ التفسير الدقيق للكسور سؤال لمحامي عمل.");
  return { items, total, leaveValue, notes, reason, wage, years: service, leaveDays: leave, noticeMonths: notice };
}

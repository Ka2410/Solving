import { ALL_ITEMS, ITEM_BY_ID, SECTIONS } from "./checklist.js";

export const STATUSES = ["pass", "fail", "na", "unchecked"];
export const STATUS_LABELS = {
  pass: "سليم",
  fail: "ملاحظة",
  na: "غير منطبق",
  unchecked: "لم يُفحص",
};

export const SEVERITY_LABELS = { 3: "حرج", 2: "مهم", 1: "عادي" };

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const EASTERN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function normalizeDigits(value) {
  return String(value)
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String(EASTERN_DIGITS.indexOf(digit)));
}

export function parseInteger(value, field, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  const raw = normalizeDigits(value).replace(/[,٬\s]/g, "").trim();
  if (!raw) throw new Error(field + " مطلوب.");
  if (!/^\d+$/.test(raw)) throw new Error(field + " يجب أن يكون عددًا صحيحًا.");
  const number = Number(raw);
  if (!Number.isSafeInteger(number)) throw new Error(field + " كبير جدًا.");
  if (number < min || number > max) throw new Error(field + " خارج النطاق المسموح.");
  return number;
}

export function parseYear(value, currentYear = new Date().getFullYear()) {
  return parseInteger(value, "سنة الصنع", { min: 1980, max: currentYear + 1 });
}

export function parseMileage(value) {
  return parseInteger(value, "قراءة العداد", { min: 0, max: 2000000 });
}

export function parsePrice(value, field = "السعر") {
  if (value === undefined || value === null || String(value).trim() === "") return null;
  const raw = normalizeDigits(value).replace(/[,٬\s]/g, "").replace(/٫/g, ".").trim();
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) throw new Error(field + " يجب أن يكون رقمًا بحد أقصى منزلتين عشريتين.");
  const number = Number(raw);
  if (!Number.isFinite(number) || number < 0) throw new Error(field + " غير صالح.");
  if (number > 100000000) throw new Error(field + " أكبر من الحد المسموح.");
  return Math.round(number * 100) / 100;
}

export function formatNumber(value) {
  if (!Number.isFinite(Number(value))) throw new Error("قيمة غير صالحة.");
  const rounded = Math.round(Number(value) * 100) / 100;
  const [whole, fraction = ""] = String(rounded).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (!fraction) return grouped;
  const trimmed = fraction.replace(/0+$/, "");
  return trimmed ? grouped + "." + trimmed : grouped;
}

export function formatEGP(value) {
  return formatNumber(value) + " ج.م";
}

export function formatKilometers(value) {
  return formatNumber(value) + " كم";
}

export function sanitizeStates(raw) {
  const states = {};
  for (const item of ALL_ITEMS) {
    const value = raw && typeof raw === "object" ? raw[item.id] : undefined;
    states[item.id] = STATUSES.includes(value) ? value : "unchecked";
  }
  return states;
}

function weightedScore(items, states) {
  let passed = 0;
  let applicable = 0;
  for (const item of items) {
    const status = states[item.id];
    if (status === "pass") {
      passed += item.severity;
      applicable += item.severity;
    } else if (status === "fail") {
      applicable += item.severity;
    }
  }
  return applicable ? Math.round((passed / applicable) * 100) : null;
}

export function summarize(rawStates) {
  const states = sanitizeStates(rawStates);
  const sections = SECTIONS.map((section) => {
    const counts = { total: section.items.length, pass: 0, fail: 0, na: 0, unchecked: 0 };
    const failed = [];
    for (const item of section.items) {
      const status = states[item.id];
      counts[status] += 1;
      if (status === "fail") failed.push(item);
    }
    return {
      id: section.id,
      title: section.title,
      ...counts,
      answered: counts.pass + counts.fail + counts.na,
      failed,
      score: weightedScore(section.items, states),
    };
  });

  const totals = { total: ALL_ITEMS.length, pass: 0, fail: 0, na: 0, unchecked: 0 };
  for (const item of ALL_ITEMS) totals[states[item.id]] += 1;
  const answered = totals.pass + totals.fail + totals.na;
  const coverage = Math.round((answered / totals.total) * 100);
  const score = weightedScore(ALL_ITEMS, states);
  const criticalFails = ALL_ITEMS.filter((item) => item.severity === 3 && states[item.id] === "fail");

  let verdict;
  if (!answered) {
    verdict = {
      level: "empty",
      title: "ابدأ بالفحص",
      text: "لم تُجب عن أي بند بعد. ابدأ بالأوراق والملكية والعداد قبل الانتقال إلى الفحص الفني.",
    };
  } else if (criticalFails.length) {
    verdict = {
      level: "stop",
      title: "توقف وراجع النقاط الحرجة",
      text: "سجّلت " + criticalFails.length + " ملاحظة حرجة. لا تكمل الشراء قبل التحقق منها مع فني أو مركز فحص، أو استبعاد السيارة.",
    };
  } else if (coverage < 60) {
    verdict = {
      level: "incomplete",
      title: "الفحص غير مكتمل",
      text: "أجبت عن " + coverage + "% من البنود فقط. أكمل الباقي قبل الاعتماد على النتيجة؛ البنود غير المفحوصة ليست سليمة بالضرورة.",
    };
  } else if (totals.fail) {
    verdict = {
      level: "caution",
      title: "توجد ملاحظات تحتاج تفاوضًا أو إصلاحًا",
      text: "لا توجد ملاحظات حرجة مسجلة، لكن هناك " + totals.fail + " بندًا يحتاج متابعة. اطلب تكلفة إصلاح مكتوبة وخفّض السعر أو اطلب الإصلاح قبل الشراء.",
    };
  } else {
    verdict = {
      level: "go",
      title: "مؤشر مبدئي مطمئن — أكمل الفحص المتخصص",
      text: "كل البنود المجابة سليمة، لكن هذا فحص يدوي غير معتمد. الخطوة التالية تقرير فني من مركز مرخص وتجربة أطول قبل الدفع.",
    };
  }

  return { states, sections, totals, answered, coverage, score, criticalFails, verdict };
}

export function nextUnchecked(rawStates) {
  const states = sanitizeStates(rawStates);
  return ALL_ITEMS.find((item) => states[item.id] === "unchecked") || null;
}

export function mileageCheck({ year, mileage, currentYear = new Date().getFullYear() }) {
  const yearValue = parseYear(year, currentYear);
  const mileageValue = parseMileage(mileage);
  const age = Math.max(1, currentYear - yearValue);
  const average = Math.round(mileageValue / age);
  let level = "ok";
  let note = "متوسط " + formatKilometers(average) + " سنويًا — مؤشر معقول، ويبقى الفحص الفني هو الفاصل.";
  if (average < 5000) {
    level = "low";
    note = "متوسط " + formatKilometers(average) + " سنويًا منخفض جدًا لعمر السيارة. تحقق من العداد وسجل الصيانة؛ قد يكون حقيقيًا أو معدّلًا.";
  } else if (average > 45000) {
    level = "high";
    note = "متوسط " + formatKilometers(average) + " سنويًا مرتفع نسبيًا. افحص التآكل وسجل الصيانة واستعد لتكاليف صيانة أعلى.";
  }
  return { age, average, level, note };
}

export function buildReport({ car = {}, states: rawStates = {}, date = "" } = {}) {
  const summary = summarize(rawStates);
  const name = cleanText(car.name) || "سيارة غير محددة";
  const year = cleanText(car.year);
  const mileage = displayMileage(car.mileage);
  const price = displayPrice(car.price);
  const seller = cleanText(car.seller);
  const notes = cleanText(car.notes);

  const lines = [];
  lines.push("تقرير فحص أولي لسيارة مستعملة");
  lines.push("أعدّه المشتري استنادًا إلى قائمة فحص يدوية — ليس تقريرًا فنيًا معتمدًا");
  lines.push("========================================");
  lines.push("السيارة: " + name);
  if (year) lines.push("سنة الصنع: " + year);
  if (mileage) lines.push("قراءة العداد: " + mileage);
  if (price) lines.push("السعر المطلوب: " + price);
  if (seller) lines.push("نوع البائع: " + seller);
  if (date) lines.push("تاريخ الفحص: " + date);
  lines.push("----------------------------------------");
  lines.push("النتيجة: " + (summary.score === null ? "لا توجد بنود مُجابة بعد" : summary.score + "%") + " (وزن البنود السليمة مقابل البنود التي تحتاج متابعة)");
  lines.push("الأسئلة المجابة: " + summary.answered + " من " + summary.totals.total + " (" + summary.coverage + "%)");
  lines.push(
    "سليم: " + summary.totals.pass +
    " | ملاحظة: " + summary.totals.fail +
    " | غير منطبق: " + summary.totals.na +
    " | لم يُفحص: " + summary.totals.unchecked,
  );
  lines.push("الحكم المبدئي: " + summary.verdict.title);
  lines.push(summary.verdict.text);
  lines.push("");

  lines.push("النقاط الحرجة:");
  if (summary.criticalFails.length) {
    for (const item of summary.criticalFails) {
      lines.push("- [" + item.sectionTitle + "] " + item.label + " — " + item.hint);
    }
  } else {
    lines.push("- لا توجد نقاط حرجة مسجلة في البنود التي أجبت عنها.");
  }
  lines.push("");

  lines.push("تفصيل الأقسام:");
  for (const section of summary.sections) {
    lines.push(
      "[" + section.title + "] " + section.answered + "/" + section.total +
      " — سليم " + section.pass + "، ملاحظات " + section.fail + "، غير منطبق " + section.na + "، لم يُفحص " + section.unchecked,
    );
    for (const item of section.failed) {
      lines.push("  - " + item.label + " (" + SEVERITY_LABELS[item.severity] + ")");
    }
  }
  lines.push("");

  lines.push("الخطوات المقترحة:");
  let step = 1;
  if (summary.criticalFails.length) {
    lines.push(step++ + ". راجع النقاط الحرجة مع البائع أو فني مستقل، واحصل على عرض إصلاح مكتوب.");
  }
  if (summary.totals.unchecked) {
    lines.push(step++ + ". أكمل " + summary.totals.unchecked + " بندًا لم يُفحص، خصوصًا في الأقسام التي لم تصلها.");
  }
  lines.push(step++ + ". اطلب تقريرًا فنيًا من مركز مرخص، وافحص السيارة على مرفاع إن أمكن.");
  lines.push(step++ + ". لا تحوّل كامل المبلغ قبل مطابقة الأوراق وإتمام نقل الملكية والتأكد من المخالفات.");
  lines.push("");

  if (notes) {
    lines.push("ملاحظات المشتري: " + notes);
    lines.push("");
  }

  lines.push("تنبيه: هذا التقرير ملاحظات فحص أولي أعدها المشتري، وليس بديلًا عن فحص مركز متخصص أو تقرير رسمي.");
  lines.push("الفحص اليدوي لا يكشف كل الأعطال المخفية، ولا يضمن حالة السيارة بعد الشراء.");
  lines.push("");
  lines.push("توقيع المشتري: ____________________    التاريخ: " + (date || "____________"));
  return lines.join("\n");
}

function cleanText(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, 200);
}

function displayMileage(value) {
  if (value === undefined || value === null || String(value).trim() === "") return "";
  try {
    return formatKilometers(parseMileage(value));
  } catch {
    return cleanText(value);
  }
}

function displayPrice(value) {
  if (value === undefined || value === null || String(value).trim() === "") return "";
  try {
    return formatEGP(parsePrice(value));
  } catch {
    return cleanText(value);
  }
}

export { ALL_ITEMS, ITEM_BY_ID, SECTIONS };

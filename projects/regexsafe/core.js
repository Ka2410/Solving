// نَمَط — مختبر تعبيرات نمطية محلي آمن: تحقق من الصيغة، كشف إرشادي لأنماط التراجع الكارثي
// (ReDoS)، وتنفيذ مطابقة محدود بعدد التكرارات. التحذير إرشادي وليس ضمانة أمنية.

const ALLOWED_FLAGS = "dgimsuy";

export function validatePattern(pattern, flags) {
  const p = String(pattern ?? "");
  if (!p) throw new RangeError("أدخل تعبيرًا نمطيًا.");
  if (p.length > 500) throw new RangeError("التعبير طويل جدًا (الحد 500 حرفًا).");
  const f = String(flags ?? "").trim();
  for (const ch of f) {
    if (!ALLOWED_FLAGS.includes(ch)) throw new RangeError("راية غير مدعومة: " + ch);
  }
  const seen = new Set();
  for (const ch of f) {
    if (seen.has(ch)) throw new RangeError("راية مكررة: " + ch);
    seen.add(ch);
  }
  try {
    return new RegExp(p, f);
  } catch (err) {
    throw new RangeError("صيغة غير صالحة: " + err.message);
  }
}

/**
 * patternRisk: فحص إرشادي لمؤشرات التراجع الكارثي:
 * كمية متداخلة فوق كمية، تناوب داخل مجموعة كمّية، أو كميتين متجاورتين.
 */
export function patternRisk(pattern) {
  const p = String(pattern ?? "");
  const reasons = [];
  if (/[+*]\s*[+*]/.test(p)) reasons.push("كميتان متجاورتان على نفس العنصر (مثل a++).");
  if (/\([^()]*[+*][^()]*\)\s*[+*]/.test(p)) reasons.push("مجموعة تحتوي كمية وهي نفسها كمّية (مثل (a+)+).");
  if (/\([^()]*\|[^()]*\)\s*[+*]/.test(p)) reasons.push("تناوب داخل مجموعة كمّية قد يفتح مسارات متعددة (مثل (a|aa)*).");
  const alternations = (p.match(/\|/g) ?? []).length;
  if (alternations > 20) reasons.push("عدد كبير من التناوبات (أكثر من 20).");
  let level = "low";
  if (reasons.length >= 1) level = "medium";
  const nested = /\([^()]*[+*][^()]*\)\s*[+*]/.test(p) || /[+*]\s*[+*]/.test(p);
  if (nested) level = "high";
  return { level, reasons };
}

export function findMatches(pattern, flags, text, opts) {
  const o = opts ?? {};
  const maxMatches = o.maxMatches ?? 200;
  const maxIter = o.maxIter ?? 10000;
  const re = validatePattern(pattern, flags);
  const risk = patternRisk(pattern);
  if (risk.level === "high") {
    throw new RangeError("نمط عالي الخطورة (تراجع كارثي محتمل) ولن يُنفذ: " + (risk.reasons[0] ?? ""));
  }
  const input = String(text ?? "");
  const out = [];
  let iter = 0;
  let m;
  while ((m = re.exec(input)) !== null) {
    iter += 1;
    if (iter > maxIter) throw new RangeError("عدد خطوات التنفيذ تجاوز الحد الأقصى — بسّط النمط أو النص.");
    out.push({ value: m[0], index: m.index, groups: m.slice(1).map((g) => (g === undefined ? null : g)) });
    if (out.length >= maxMatches) break;
    if (m[0] === "") re.lastIndex += 1;
  }
  return { matches: out, truncated: out.length >= maxMatches, risk };
}

export const SAMPLES = [
  { name: "موبايل مصري", pattern: "01[0125]\\d{8}", flags: "g", sample: "اتصل على 01012345678 أو 01198765432" },
  { name: "رقم قومي مصري", pattern: "[23]\\d{13}", flags: "g", sample: "الرقم القومي 29805150102345" },
  { name: "حروف عربية", pattern: "[\\u0600-\\u06FF]+", flags: "g", sample: "مرحبًا بالعالم 123" },
  { name: "بريد إلكتروني", pattern: "[\\w.+-]+@[\\w-]+\\.[\\w.]+", flags: "g", sample: "راسلنا على user@example.com اليوم" },
  { name: "خطر: تراجع كارثي", pattern: "(a+)+$", flags: "", sample: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaab" },
];

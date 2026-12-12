const ALLOWED_EVIDENCE = new Map([
  ["receipt", "الفاتورة أو الإيصال"],
  ["product-photo", "صور المنتج أو العطل الظاهر"],
  ["serial", "الموديل والرقم التسلسلي"],
  ["messages", "المراسلات أو أرقام البلاغات السابقة"],
  ["manual", "دليل المنتج أو شروط الضمان المكتوبة"],
]);

function clean(value, multiline = false) {
  const normalized = String(value ?? "").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "");
  return (multiline ? normalized : normalized.replace(/\n/g, " ").replace(/\s+/g, " ")).trim();
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function quoteBlock(value) {
  return value.split("\n").map(line => `> ${line.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") || " "}`).join("\n");
}

function escapeIcs(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function foldIcsLine(line) {
  const encoder = new TextEncoder();
  const chunks = [];
  let chunk = "";
  let bytes = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (chunk && bytes + size > 75) {
      chunks.push(chunk);
      chunk = ` ${character}`;
      bytes = 1 + size;
    } else {
      chunk += character;
      bytes += size;
    }
  }
  chunks.push(chunk);
  return chunks.join("\r\n");
}

function nextDay(date) {
  const [year, month, day] = date.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + 1));
  return next.toISOString().slice(0, 10).replaceAll("-", "");
}

export function buildClaimPack(input = {}) {
  const data = {
    product: clean(input.product),
    seller: clean(input.seller),
    reference: clean(input.reference),
    purchaseDate: clean(input.purchaseDate),
    warrantyEnd: clean(input.warrantyEnd),
    issue: clean(input.issue, true),
    chronology: clean(input.chronology, true),
    evidence: Array.isArray(input.evidence) ? input.evidence.filter(item => ALLOWED_EVIDENCE.has(item)) : [],
  };
  const errors = [];
  if (!data.product) errors.push("اكتب اسم المنتج.");
  if (!data.seller) errors.push("اكتب اسم المتجر أو مركز الخدمة.");
  if (!validDate(data.purchaseDate)) errors.push("أدخل تاريخ شراء صحيحًا.");
  if (data.warrantyEnd && !validDate(data.warrantyEnd)) errors.push("أدخل تاريخ ضمان صحيحًا أو اتركه فارغًا.");
  if (data.warrantyEnd && validDate(data.purchaseDate) && data.warrantyEnd < data.purchaseDate) errors.push("تاريخ نهاية الضمان لا يمكن أن يسبق تاريخ الشراء.");
  if (!data.issue) errors.push("اكتب وصفًا للمشكلة.");
  if (errors.length) return { ok: false, errors };

  const lines = [
    "# ملف متابعة الضمان أو الاسترجاع",
    "",
    "## بيانات الشراء",
    `- المنتج: ${data.product}`,
    `- المتجر أو مركز الخدمة: ${data.seller}`,
    `- رقم الطلب أو البلاغ: ${data.reference || "غير مضاف"}`,
    `- تاريخ الشراء: ${data.purchaseDate}`,
    `- نهاية الضمان (حسب إدخال المستخدم): ${data.warrantyEnd || "غير مضافة"}`,
    "",
    "## وصف المشكلة",
    quoteBlock(data.issue),
    "",
    "## سجل التواصل",
    data.chronology ? quoteBlock(data.chronology) : "لم تتم إضافة تواصل سابق.",
    "",
    "## قائمة الأدلة",
    ...[...ALLOWED_EVIDENCE].map(([key, label]) => `- [${data.evidence.includes(key) ? "x" : " "}] ${label}`),
    "",
    "## مسودة رسالة",
    `مرحبًا، أتواصل معكم بخصوص ${data.product} الذي اشتريته بتاريخ ${data.purchaseDate}.`,
    "أرجو مراجعة المشكلة الموضحة وإفادتي بالخطوات التالية وفق شروط الضمان المكتوبة أو سياسة الاسترجاع المعمول بها. يمكنني تزويدكم بالأدلة المحددة أعلاه.",
    data.reference ? `رقم الطلب أو البلاغ: ${data.reference}` : "",
    "",
    "---",
    "هذا الملف ينظم المعلومات التي أدخلها المستخدم. لا يحدد الاستحقاق القانوني ولا يفسر شروط الضمان أو يستبدل إرشادات حماية المستهلك المحلية.",
  ].filter((line, index, all) => line !== "" || all[index - 1] !== "").join("\n");
  return { ok: true, markdown: lines, evidenceCount: data.evidence.length };
}

export function buildFollowUpCalendar({ date, uid, product = "" } = {}) {
  if (!validDate(String(date ?? ""))) return { ok: false, error: "اختار تاريخ متابعة صحيحًا." };
  const safeUid = clean(uid) || "claimflow-follow-up@solving.local";
  const summary = product ? `متابعة طلب ضمان: ${clean(product)}` : "متابعة طلب الضمان";
  const start = String(date).replaceAll("-", "");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const calendar = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Solving//ClaimFlow//AR",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${escapeIcs(safeUid)}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${start}`,
    `DTEND;VALUE=DATE:${nextDay(String(date))}`,
    `SUMMARY:${escapeIcs(summary)}`,
    "DESCRIPTION:افتح ملف متابعة الضمان المحفوظ على جهازك.",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].map(foldIcsLine).join("\r\n");
  return { ok: true, calendar };
}

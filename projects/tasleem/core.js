export const GROUPS = [
  { id: "scope", title: "النطاق والقبول", items: ["مطابقة التسليم مع النطاق المتفق عليه", "توثيق التعديلات المعتمدة خارج النطاق الأصلي", "تسجيل العناصر غير المشمولة بوضوح", "تأكيد معايير القبول مع العميل", "مطابقة العناصر المنفذة مع العرض الفني والمالي"] },
  { id: "deliverables", title: "الملفات والمخرجات", items: ["رابط الموقع النهائي يعمل من جهاز مستقل", "تسليم ملفات المصدر المتفق عليها", "تسليم ملفات التصميم والأصول القابلة للتحرير", "تحديد النسخة النهائية ومكان كل ملف", "إرفاق دليل الاستخدام أو README"] },
  { id: "access", title: "الحسابات والصلاحيات", items: ["نقل ملكية الدومين أو توضيح مالكه", "إضافة العميل كمالك للحسابات المطلوبة", "نقل الاستضافة وبيانات DNS بطريقة آمنة", "مراجعة مفاتيح API وتدوير مفاتيح المطور", "إزالة أو تخفيض صلاحيات الوصول غير المطلوبة"] },
  { id: "operations", title: "التشغيل والصيانة", items: ["توضيح طريقة النشر والتحديث", "تسجيل الخدمات الخارجية والاشتراكات", "توضيح النسخ الاحتياطي والاستعادة", "توثيق القيود والمشكلات المعروفة", "تحديد مسؤولية الصيانة بعد التسليم"] },
  { id: "closeout", title: "الإغلاق والدعم", items: ["تسجيل العناصر المفتوحة ومالك كل عنصر", "تحديد مدة دعم الإغلاق المتفق عليها", "توضيح ما يعتبر طلب تطوير جديد", "تأكيد استلام العميل للمخرجات", "تسجيل تاريخ الإغلاق وطريقة الاعتماد"] },
];

export function createChecklist() {
  return GROUPS.map(group => ({ id: group.id, title: group.title, items: group.items.map((label, index) => ({ id: group.id + "-" + index, label, done: false })) }));
}

export function normalizeChecklist(value) {
  const source = Array.isArray(value) ? value : [];
  const allowed = new Map(GROUPS.map(g => [g.id, g]));
  return GROUPS.map(group => {
    const incoming = source.find(item => item && item.id === group.id);
    const incomingItems = new Map((Array.isArray(incoming?.items) ? incoming.items : []).map(item => [item?.id, item]));
    return {
      id: group.id,
      title: group.title,
      items: group.items.map((label, index) => {
        const id = group.id + "-" + index;
        return { id, label, done: incomingItems.get(id)?.done === true };
      }),
    };
  }).filter(group => allowed.has(group.id));
}

export function getProgress(checklist) {
  const groups = normalizeChecklist(checklist);
  const total = groups.reduce((sum, group) => sum + group.items.length, 0);
  const done = groups.reduce((sum, group) => sum + group.items.filter(item => item.done).length, 0);
  return { done, total, percent: total ? Math.round(done / total * 100) : 0, remaining: total - done };
}

// High-confidence local patterns only; this is not a complete secret scanner.
export function findCredentialWarnings(fields = {}) {
  const patterns = [
    { label: "مفتاح AWS", regex: /\bAKIA[0-9A-Z]{16}\b/ },
    { label: "رمز GitHub", regex: /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})\b/ },
    { label: "رمز Slack", regex: /\bxox[baprs]-[A-Za-z0-9-]{20,}\b/ },
    { label: "مفتاح Stripe حي", regex: /\bsk_live_[A-Za-z0-9]{16,}\b/ },
    { label: "مفتاح خاص", regex: /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/i },
  ];
  const generic = /\b(?:api[_-]?key|secret|password|access[_-]?token|refresh[_-]?token)\b\s*[:=]\s*["']?([A-Za-z0-9_./+=-]{12,})/i;
  const placeholders = /^(?:your[_-]?(?:api[_-]?)?key|replace[_-]?me|change[_-]?me|example|sample|dummy|test|xxxx+|redacted)$/i;
  const warnings = new Set();
  for (const value of Object.values(fields)) {
    const text = String(value ?? "");
    for (const pattern of patterns) if (pattern.regex.test(text)) warnings.add(pattern.label);
    const match = text.match(generic);
    if (match && !placeholders.test(match[1])) warnings.add("قيمة حساسة بعد حقل مفتاح أو كلمة مرور");
  }
  return [...warnings];
}

export function buildReport(input = {}) {
  const checklist = normalizeChecklist(input.checklist);
  const progress = getProgress(checklist);
  const project = clean(input.project, 100) || "مشروع بدون اسم";
  const client = clean(input.client, 100) || "غير محدد";
  const date = clean(input.date, 30) || "غير محدد";
  const owner = clean(input.owner, 100) || "غير محدد";
  const link = safeUrl(input.liveUrl);
  const notes = clean(input.notes, 1200);
  const lines = [
    "# محضر تسليم مشروع: " + project,
    "",
    "- العميل: " + client,
    "- تاريخ التسليم: " + date,
    "- مسؤول الاستلام: " + owner,
    "- رابط المشروع: " + (link || "لم يُحدد"),
    "- الإنجاز: " + progress.done + "/" + progress.total + " (" + progress.percent + "%)",
    "",
    "## قائمة التسليم",
  ];
  for (const group of checklist) {
    lines.push("", "### " + group.title);
    for (const item of group.items) lines.push("- [" + (item.done ? "x" : " ") + "] " + item.label);
  }
  lines.push("", "## ملاحظات وعناصر مفتوحة", notes || "لا توجد ملاحظات مسجلة.", "", "## تأكيد الاستلام", "هذا سجل تنظيمي لما تم وضع علامة عليه فقط. لا يثبت وحده القبول التعاقدي أو نقل الملكية أو سداد المستحقات؛ يُرجع إلى الاتفاق المكتوب.");
  return lines.join("\n");
}

function clean(value, max) {
  return String(value ?? "").replace(/<[^>]*>/g, "").replace(/[\r\n\t]+/g, " ").trim().slice(0, max);
}

function safeUrl(value) {
  const raw = clean(value, 300);
  try {
    const url = new URL(raw);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
}

export const STATUSES = new Set(["pending", "approved", "rejected"]);

export function createChange(input, id = globalThis.crypto?.randomUUID?.() || String(Date.now())) {
  const title = String(input.title ?? "").trim();
  const details = String(input.details ?? "").trim();
  const amount = Number(input.amount ?? 0);
  const days = Number(input.days ?? 0);
  const date = String(input.date ?? "");
  if (!title || title.length > 120) throw new RangeError("اكتب عنوانًا من 1 إلى 120 حرفًا.");
  if (!details || details.length > 1200) throw new RangeError("اكتب تفاصيل من 1 إلى 1200 حرف.");
  if (!Number.isFinite(amount)) throw new RangeError("فرق التكلفة لازم يكون رقمًا صالحًا.");
  if (!Number.isInteger(days) || days < 0 || days > 3650) throw new RangeError("الأيام الإضافية عدد صحيح من 0 إلى 3650.");
  if (!STATUSES.has(input.status)) throw new RangeError("حالة التغيير غير معروفة.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || new Date(date + "T00:00:00Z").toISOString().slice(0, 10) !== date) throw new RangeError("أدخل تاريخًا صالحًا.");
  return { id: String(id), title, details, amount, days, date, status: input.status };
}

export function summarize(changes, baseAmount = 0) {
  const base = Number(baseAmount);
  if (!Number.isFinite(base) || base < 0) throw new RangeError("قيمة الاتفاق الأصلي رقم غير سالب.");
  const approved = changes.filter(change => change.status === "approved");
  const pending = changes.filter(change => change.status === "pending");
  const sum = rows => rows.reduce((total, change) => total + change.amount, 0);
  return {
    original: base,
    approvedDelta: sum(approved),
    approvedTotal: base + sum(approved),
    pendingDelta: sum(pending),
    approvedDays: approved.reduce((total, change) => total + change.days, 0),
    approvedCount: approved.length,
    pendingCount: pending.length,
  };
}

export function parseBackup(value) {
  let data;
  try { data = typeof value === "string" ? JSON.parse(value) : value; }
  catch { throw new RangeError("ملف النسخة الاحتياطية مش بصيغة JSON سليمة."); }
  if (!data || data.version !== 1 || !data.project || !Array.isArray(data.changes)) throw new RangeError("صيغة النسخة غير مدعومة.");
  if (data.changes.length > 2000) throw new RangeError("النسخة فيها تغييرات أكثر من الحد المسموح.");
  const baseAmount = Number(data.project.baseAmount ?? 0);
  if (!Number.isFinite(baseAmount) || baseAmount < 0) throw new RangeError("قيمة الاتفاق الأصلي في النسخة غير صالحة.");
  const changes = data.changes.map((change, index) => createChange(change, change.id || `restored-${index}`));
  return {
    project: {
      name: String(data.project.name ?? "").slice(0, 100),
      contractor: String(data.project.contractor ?? "").slice(0, 100),
      baseAmount,
      currency: ["EGP", "SAR", "AED", "USD", "EUR"].includes(data.project.currency) ? data.project.currency : "EGP",
    },
    changes,
  };
}

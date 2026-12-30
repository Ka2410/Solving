// بنك المصروف — منطق الدفاتر (نقي)
// المبالغ بوحدات كاملة (جنيه/ريال/دينار) لتجنب كسور عشرية
export const MAX_KIDS = 6;
export const WEEKDAYS_AR = Object.freeze(["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"]);
export const KINDS = Object.freeze(["allowance", "save", "spend", "donate"]);

export function parseISO(value, label) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? ""));
  if (!m) throw new TypeError(label + " بصيغة YYYY-MM-DD.");
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (d.getUTCFullYear() !== Number(m[1]) || d.getUTCMonth() !== Number(m[2]) - 1 || d.getUTCDate() !== Number(m[3])) throw new RangeError(label + " غير موجود.");
  return d;
}

export function validateKid(kids, input) {
  const name = String(input?.name ?? "").trim().slice(0, 30);
  if (!name) throw new TypeError("اسم الطفل مطلوب.");
  const weekly = Number(input?.weekly);
  if (!Number.isInteger(weekly) || weekly < 1 || weekly > 100000) throw new RangeError("المصروف الأسبوعي رقم موجب صحيح.");
  const day = Number(input?.day);
  if (!Number.isInteger(day) || day < 0 || day > 6) throw new RangeError("يوم الصرف بين 0 (الأحد) و6 (السبت).");
  if (!Array.isArray(kids)) throw new TypeError("قائمة أطفال غير صالحة.");
  if (kids.length >= MAX_KIDS) throw new RangeError("أقصى عدد أطفال " + MAX_KIDS + ".");
  if (kids.some(k => k.name === name)) throw new TypeError("الاسم مسجل بالفعل.");
  return { name, weekly, day };
}

export function addKid(kids, input) {
  const kid = validateKid(kids, input);
  return [...kids, { ...kid, id: "k" + (kids.length + 1) }];
}

// أول يوم صرف يأتي في تاريخ اليوم أو بعده
export function nextAllowanceDate(kid, todayISO) {
  const today = parseISO(todayISO, "تاريخ اليوم");
  const todayDay = today.getUTCDay();
  let diff = kid.day - todayDay;
  if (diff < 0) diff += 7;
  const next = new Date(today.getTime() + diff * 86400000);
  return next.toISOString().slice(0, 10);
}

export function validateTx(input) {
  const kidId = String(input?.kidId ?? "");
  if (!/^k\d+$/.test(kidId)) throw new TypeError("طفل غير صالح.");
  if (!KINDS.includes(input?.kind)) throw new TypeError("نوع الحركة غير معروف.");
  const amount = Number(input?.amount);
  if (!Number.isInteger(amount) || amount <= 0 || amount > 1000000) throw new RangeError("المبلغ رقم موجب صحيح.");
  const date = String(input?.date ?? "");
  parseISO(date, "تاريخ الحركة");
  const note = String(input?.note ?? "").trim().slice(0, 60);
  return { kidId, kind: input.kind, amount, date, note };
}

export function addTx(txs, input) {
  if (!Array.isArray(txs)) throw new TypeError("سجل غير صالح.");
  if (txs.length >= 500) throw new RangeError("أقصى عدد حركات 500. امسح القديم.");
  const tx = validateTx(input);
  return [...txs, tx];
}

export function balance(txs, kidId) {
  let total = 0;
  for (const t of txs) {
    if (t.kidId !== kidId) continue;
    if (t.kind === "allowance" || t.kind === "save") total += t.amount;
    else total -= t.amount;
  }
  return total;
}

export function kindTotals(txs, kidId) {
  const totals = { allowance: 0, save: 0, spend: 0, donate: 0 };
  for (const t of txs) if (t.kidId === kidId) totals[t.kind] += t.amount;
  return totals;
}

export function goalProgress(total, goal) {
  const g = Number(goal);
  if (!Number.isInteger(g) || g < 1) throw new RangeError("الهدف رقم موجب صحيح.");
  const pct = Math.min(100, Math.floor((total / g) * 100));
  return { remaining: Math.max(0, g - total), pct, reached: total >= g };
}

// خطة التقسيم: وفر + تصدق ثم الباقي صرف (أعداد صحيحة)
export function splitSuggestion(amount, savePct = 50, donatePct = 10) {
  const a = Number(amount);
  const s = Number(savePct);
  const d = Number(donatePct);
  if (!Number.isInteger(a) || a < 1) throw new RangeError("المبلغ رقم موجب صحيح.");
  if (!Number.isInteger(s) || !Number.isInteger(d) || s < 0 || d < 0 || s + d > 100) throw new RangeError("النسب أعداد صحيحة ومجموعها 100 على الأكثر.");
  return { save: Math.floor(a * s / 100), donate: Math.floor(a * d / 100), spend: a - Math.floor(a * s / 100) - Math.floor(a * d / 100) };
}

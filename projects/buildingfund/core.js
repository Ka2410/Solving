export function normalizeDigits(value) {
  return String(value ?? "")
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, ".").replace(/٬/g, ",");
}

export function parseAmount(value, label = "Amount") {
  if (typeof value === "number") {
    if (!Number.isFinite(value) || value < 0 || value > 1e9) throw new RangeError(`${label} must be finite and non-negative.`);
    return Math.round((value + Number.EPSILON) * 100);
  }
  let raw = normalizeDigits(value).trim().replace(/\s+/g, "").replace(/(?:جنيه(?:مصري)?|EGP|LE)/gi, "");
  if (!raw) return 0;
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(raw)) raw = raw.replace(/,/g, "");
  else if (raw.includes(",")) raw = raw.replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) throw new TypeError(`${label} must be a non-negative amount with up to two decimals.`);
  const [whole, fraction = ""] = raw.split(".");
  return Number(whole) * 100 + Number((fraction + "00").slice(0, 2));
}

export function parseUnitId(value, label = "Unit") {
  const raw = normalizeDigits(value).trim();
  if (!raw) throw new TypeError(`${label} must not be empty.`);
  return raw;
}

function normalizeMonth(value, label = "Month") {
  const text = normalizeDigits(value).trim();
  if (!/^\d{4}-\d{2}$/.test(text)) throw new TypeError(`${label} must use the YYYY-MM form.`);
  const month = Number(text.slice(5, 7));
  if (month < 1 || month > 12) throw new TypeError(`${label} must be a real month.`);
  return text;
}

export function addPayment(ledger, { unit, amount, month, note = "" }) {
  const amountPiastres = parseAmount(amount, "Payment amount");
  const id = parseUnitId(unit);
  const normalizedMonth = normalizeMonth(month);
  ledger.payments.push({ unit: id, amountPiastres, month: normalizedMonth, note: String(note).trim() });
  return ledger.payments[ledger.payments.length - 1];
}

export function addExpense(ledger, { description, amount, month }) {
  const amountPiastres = parseAmount(amount, "Expense amount");
  if (!String(description ?? "").trim()) throw new TypeError("Expense description must not be empty.");
  const normalizedMonth = normalizeMonth(month);
  ledger.expenses.push({
    description: String(description).trim(),
    amountPiastres,
    month: normalizeDigits(month).trim(),
  });
  return ledger.expenses[ledger.expenses.length - 1];
}

export function unitBalances(ledger, { monthlyDue = 0 } = {}) {
  const duePiastres = parseAmount(monthlyDue, "Monthly due");
  const units = new Map();
  const touch = id => {
    if (!units.has(id)) units.set(id, { unit: id, paidPiastres: 0, duePiastres: 0, monthsPaid: new Set() });
    return units.get(id);
  };
  for (const payment of ledger.payments) {
    const entry = touch(payment.unit);
    entry.paidPiastres += payment.amountPiastres;
    entry.monthsPaid.add(payment.month);
  }
  const monthsCounted = new Set(ledger.payments.map(p => p.month));
  for (const unit of units.values()) {
    unit.duePiastres = duePiastres * unit.monthsPaid.size;
    unit.balancePiastres = unit.paidPiastres - unit.duePiastres;
  }
  return {
    units: [...units.values()].sort((a, b) => a.unit.localeCompare(b.unit, "ar")),
    monthsCounted: [...monthsCounted].sort(),
  };
}

export function fundSummary(ledger, options = {}) {
  const paidPiastres = ledger.payments.reduce((sum, p) => sum + p.amountPiastres, 0);
  const spentPiastres = ledger.expenses.reduce((sum, e) => sum + e.amountPiastres, 0);
  const balances = unitBalances(ledger, options);
  const arrears = balances.units.filter(u => u.balancePiastres < 0);
  return {
    paidPiastres,
    spentPiastres,
    cashPiastres: paidPiastres - spentPiastres,
    expenseCount: ledger.expenses.length,
    units: balances.units,
    arrears,
  };
}

export function expenseShares(ledger) {
  const total = ledger.expenses.reduce((sum, e) => sum + e.amountPiastres, 0);
  const byDescription = new Map();
  for (const expense of ledger.expenses) {
    const bucket = byDescription.get(expense.description) ?? { description: expense.description, amountPiastres: 0, count: 0 };
    bucket.amountPiastres += expense.amountPiastres;
    bucket.count += 1;
    byDescription.set(expense.description, bucket);
  }
  return [...byDescription.values()]
    .map(entry => ({
      ...entry,
      share: total === 0 ? 0 : Math.round((entry.amountPiastres / total) * 1000) / 10,
    }))
    .sort((a, b) => b.amountPiastres - a.amountPiastres);
}

export function buildStatement(ledger, options = {}) {
  const summary = fundSummary(ledger, options);
  const lines = [
    "كشف حساب صندوق العمارة",
    "======================",
    `إجمالي المقبوضات: ${(summary.paidPiastres / 100).toFixed(2)} ج.م`,
    `إجمالي المصروفات: ${(summary.spentPiastres / 100).toFixed(2)} ج.م`,
    `النقد المتبقي: ${(summary.cashPiastres / 100).toFixed(2)} ج.م`,
    "",
    "أرصدة الوحدات:",
  ];
  if (summary.units.length === 0) lines.push("- لا توجد مدفوعات مسجلة.");
  for (const unit of summary.units) {
    const status = unit.balancePiastres === 0 ? "مسدد" : unit.balancePiastres > 0 ? "له رصيد" : "متأخر";
    lines.push(`- وحدة ${unit.unit}: دفع ${(unit.paidPiastres / 100).toFixed(2)} — مستحق عليه ${(unit.duePiastres / 100).toFixed(2)} — ${status}`);
  }
  lines.push("", "المصروفات حسب البند:");
  const shares = expenseShares(ledger);
  if (shares.length === 0) lines.push("- لا توجد مصروفات مسجلة.");
  for (const share of shares) {
    lines.push(`- ${share.description}: ${(share.amountPiastres / 100).toFixed(2)} ج.م (${share.share}%)`);
  }
  lines.push("", "هذا الكشف سجل تنظيمي للأمامي ولا يغني عن قرارات جمعية العمارته الموثقة.");
  return lines.join("\n");
}

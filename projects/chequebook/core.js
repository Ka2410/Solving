export const STATUSES = Object.freeze(["held", "deposited", "cleared", "returned"]);

export const STATUS_LABELS = Object.freeze({
  held: "بالمحفظة",
  deposited: "مودع بالبنك",
  cleared: "محصّل",
  returned: "مرتجع",
});

export function normalizeDigits(value) {
  return String(value ?? "")
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, ".").replace(/٬/g, ",");
}

export function parseAmount(value) {
  if (typeof value === "number") {
    if (!Number.isFinite(value) || value < 0 || value > 1e10) throw new RangeError("Amount must be finite and non-negative.");
    return Math.round((value + Number.EPSILON) * 100);
  }
  let raw = normalizeDigits(value).trim().replace(/\s+/g, "").replace(/(?:جنيه(?:مصري)?|EGP|LE)/gi, "");
  if (!raw) throw new TypeError("Amount must not be empty.");
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(raw)) raw = raw.replace(/,/g, "");
  else if (raw.includes(",")) raw = raw.replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) throw new TypeError("Amount must be a non-negative number with up to two decimals.");
  return Number(raw.split(".")[0]) * 100 + Number(((raw.split(".")[1] ?? "") + "00").slice(0, 2));
}

function isoDate(value) {
  const text = normalizeDigits(value).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) throw new TypeError("Dates must use the YYYY-MM-DD form.");
  const date = new Date(`${text}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) throw new TypeError("Invalid calendar date.");
  return text;
}

export function addCheque(ledger, entry) {
  if (!Array.isArray(ledger)) throw new TypeError("Ledger must be an array.");
  const { bank, number, drawer, amount, dueDate, status = "held" } = entry ?? {};
  if (!String(bank ?? "").trim()) throw new TypeError("Bank must not be empty.");
  if (!String(number ?? "").trim()) throw new TypeError("Cheque number must not be empty.");
  if (!String(drawer ?? "").trim()) throw new TypeError("Drawer must not be empty.");
  const amountPiastres = parseAmount(amount);
  const date = isoDate(dueDate);
  if (!STATUSES.includes(status)) throw new TypeError(`Status must be one of: ${STATUSES.join(", ")}.`);
  if (ledger.some(item => item.number === String(number).trim() && item.bank === String(bank).trim())) {
    throw new TypeError("A cheque with the same bank and number already exists.");
  }
  ledger.push({
    id: ledger.length + 1,
    bank: String(bank).trim(),
    number: String(number).trim(),
    drawer: String(drawer).trim(),
    amountPiastres,
    dueDate: date,
    status,
  });
  return ledger[ledger.length - 1];
}

export function setStatus(ledger, id, status) {
  const cheque = ledger.find(item => item.id === id);
  if (!cheque) throw new TypeError("Cheque not found.");
  if (!STATUSES.includes(status)) throw new TypeError(`Status must be one of: ${STATUSES.join(", ")}.`);
  if (cheque.status === "cleared") throw new TypeError("A cleared cheque cannot change status.");
  cheque.status = status;
  return cheque;
}

export function isOverdue(cheque, today = new Date()) {
  const due = new Date(`${cheque.dueDate}T00:00:00Z`);
  const cutoff = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  return due < cutoff && cheque.status !== "cleared" && cheque.status !== "returned";
}

export function summarize(ledger, today = new Date()) {
  const byStatus = { held: 0, deposited: 0, cleared: 0, returned: 0 };
  let outstandingPiastres = 0;
  const overdue = [];
  const byMonth = new Map();
  for (const cheque of [...ledger].sort((a, b) => a.dueDate.localeCompare(b.dueDate))) {
    byStatus[cheque.status] += 1;
    if (cheque.status === "held" || cheque.status === "deposited") {
      outstandingPiastres += cheque.amountPiastres;
      if (isOverdue(cheque, today)) overdue.push(cheque);
    }
    const month = cheque.dueDate.slice(0, 7);
    const bucket = byMonth.get(month) ?? { count: 0, amountPiastres: 0 };
    bucket.count += 1;
    bucket.amountPiastres += cheque.amountPiastres;
    byMonth.set(month, bucket);
  }
  return {
    byStatus,
    outstandingPiastres,
    overdue,
    months: [...byMonth.entries()].map(([month, bucket]) => ({ month, ...bucket })),
  };
}

export function toCsv(ledger) {
  const header = "bank,number,drawer,due_date,amount_egp,status";
  const rows = ledger.map(c => [
    c.bank, c.number, c.drawer, c.dueDate,
    (c.amountPiastres / 100).toFixed(2), c.status,
  ].map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(","));
  return [header, ...rows].join("\n");
}

import { addExpense, addPayment, buildStatement, fundSummary } from "./core.js";

const $ = id => document.getElementById(id);
const STORAGE_KEY = "buildingfund.ledger.v1";

function show(id, message, kind = "error") {
  const box = $(id);
  box.textContent = message;
  box.className = `form-error ${kind}`;
  box.hidden = !message;
}

function loadLedger() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return parsed && Array.isArray(parsed.payments) && Array.isArray(parsed.expenses)
      ? parsed
      : { payments: [], expenses: [] };
  } catch {
    return { payments: [], expenses: [] };
  }
}

function saveLedger(ledger) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ledger));
  } catch {
    show("expError", "تعذر الحفظ في المتصفح؛ اطبع الكشف كنسخة احتياطية.");
  }
}

function render() {
  const ledger = loadLedger();
  const due = $("monthlyDue").value;
  const summary = fundSummary(ledger, { monthlyDue: due });
  const badge = $("cashBadge");
  const cash = summary.cashPiastres / 100;
  badge.textContent = `النقد المتبقي: ${cash.toLocaleString("en-US", { minimumFractionDigits: 2 })} ج.م`;
  badge.className = `verdict ${cash < 0 ? "bad" : "ok"}`;
  const list = $("summary");
  list.replaceChildren();
  const rows = [
    `مقبوضات: ${(summary.paidPiastres / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })} ج.م — مصروفات: ${(summary.spentPiastres / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })} ج.م`,
    `وحدات سجّلت دفعات: ${summary.units.length} — وحدات متأخرة: ${summary.arrears.length}${summary.arrears.length ? ` (${summary.arrears.map(u => u.unit).join("، ")})` : ""}`,
  ];
  for (const text of rows) {
    const li = document.createElement("li");
    li.className = "flag ok";
    li.textContent = text;
    list.appendChild(li);
  }
  $("statement").textContent = buildStatement(ledger, { monthlyDue: due });
}

$("addPayBtn").addEventListener("click", () => {
  show("payError", "");
  const ledger = loadLedger();
  try {
    addPayment(ledger, {
      unit: $("unit").value,
      amount: $("payAmount").value,
      month: $("payMonth").value,
    });
    saveLedger(ledger);
    $("payAmount").value = "";
    render();
    show("payError", "سُجلت الدفعة.", "ok");
  } catch (error) {
    show("payError", error instanceof Error ? error.message : "تعذر التسجيل.");
  }
});

$("addExpBtn").addEventListener("click", () => {
  show("expError", "");
  const ledger = loadLedger();
  try {
    addExpense(ledger, {
      description: $("expDescription").value,
      amount: $("expAmount").value,
      month: $("expMonth").value,
    });
    saveLedger(ledger);
    $("expDescription").value = "";
    $("expAmount").value = "";
    render();
    show("expError", "سُجل المصروف.", "ok");
  } catch (error) {
    show("expError", error instanceof Error ? error.message : "تعذر التسجيل.");
  }
});

$("monthlyDue").addEventListener("change", render);

$("printBtn").addEventListener("click", () => window.print());

$("wipeBtn").addEventListener("click", () => {
  if (!confirm("سيتم حذف كل السجل من هذا المتصفح. متأكد؟")) return;
  localStorage.removeItem(STORAGE_KEY);
  render();
});

render();

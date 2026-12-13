import { STATUS_LABELS, addCheque, setStatus, summarize, toCsv } from "./core.js";

const $ = id => document.getElementById(id);
const STORAGE_KEY = "chequebook.ledger.v1";

function show(message, kind = "error") {
  const box = $("formError");
  box.textContent = message;
  box.className = `form-error ${kind}`;
  box.hidden = !message;
}

function loadLedger() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLedger(ledger) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ledger));
  } catch {
    show("تعذر الحفظ في المتصفح؛ صدّر CSV كنسخة احتياطية.", "error");
  }
}

function render() {
  const ledger = loadLedger();
  const summary = summarize(ledger);
  $("totalBadge").textContent = `مستحق تحت التحصيل: ${(summary.outstandingPiastres / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })} ج.م`;
  const summaryList = $("summary");
  summaryList.replaceChildren();
  const rows = [
    `بالمحفظة: ${summary.byStatus.held} — مودع بالبنك: ${summary.byStatus.deposited} — محصّل: ${summary.byStatus.cleared} — مرتجع: ${summary.byStatus.returned}`,
    `متأخر عن استحقاقه ولم يُحصّل: ${summary.overdue.length} شيك${summary.overdue.length ? ` — الأقرب: شيك ${summary.overdue[0].number} بتاريخ ${summary.overdue[0].dueDate}` : ""}`,
    ...summary.months.slice(0, 6).map(m => `${m.month}: ${m.count} شيك بإجمالي ${(m.amountPiastres / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })} ج.م`),
  ];
  for (const text of rows) {
    const li = document.createElement("li");
    li.className = "flag ok";
    li.textContent = text;
    summaryList.appendChild(li);
  }
  const ledgerList = $("ledger");
  ledgerList.replaceChildren();
  if (ledger.length === 0) {
    const li = document.createElement("li");
    li.className = "flag info";
    li.textContent = "لا توجد شيكات مسجلة بعد.";
    ledgerList.appendChild(li);
    return;
  }
  for (const cheque of ledger) {
    const li = document.createElement("li");
    li.className = `flag ${cheque.status === "returned" ? "high" : cheque.status === "cleared" ? "ok" : "info"}`;
    const select = document.createElement("select");
    select.setAttribute("aria-label", `حالة الشيك ${cheque.number}`);
    for (const [value, label] of Object.entries(STATUS_LABELS)) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      if (value === cheque.status) option.selected = true;
      select.appendChild(option);
    }
    select.addEventListener("change", () => {
      const next = loadLedger();
      try {
        setStatus(next, cheque.id, select.value);
        saveLedger(next);
        render();
      } catch (error) {
        show(error.message);
        render();
      }
    });
    li.append(document.createTextNode(`${cheque.dueDate} — ${cheque.bank} — شيك ${cheque.number} — ${cheque.drawer} — ${(cheque.amountPiastres / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })} ج.م — `), select);
    ledgerList.appendChild(li);
  }
}

$("addBtn").addEventListener("click", () => {
  show("");
  const ledger = loadLedger();
  try {
    addCheque(ledger, {
      bank: $("bank").value,
      number: $("number").value,
      drawer: $("drawer").value,
      amount: $("amount").value,
      dueDate: $("dueDate").value,
    });
    saveLedger(ledger);
    for (const id of ["bank", "number", "drawer", "amount", "dueDate"]) $(id).value = "";
    render();
    show("أُضيف الشيك.", "ok");
  } catch (error) {
    show(error instanceof Error ? error.message : "تعذر الإضافة.");
  }
});

$("csvBtn").addEventListener("click", () => {
  const csv = toCsv(loadLedger());
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "cheques.csv";
  link.click();
  URL.revokeObjectURL(url);
});

$("wipeBtn").addEventListener("click", () => {
  if (!confirm("سيتم حذف كل السجل من هذا المتصفح. متأكد؟")) return;
  localStorage.removeItem(STORAGE_KEY);
  render();
});

render();

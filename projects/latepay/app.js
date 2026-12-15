import { parseISODate, summarize, dunningStage, formatEGP } from "./core.js";

const form = document.getElementById("invoiceForm");
const formError = document.getElementById("formError");
const agingBox = document.getElementById("aging");
const listBox = document.getElementById("list");
const templateBox = document.getElementById("template");
const copyState = document.getElementById("copyState");
const asOfInput = document.getElementById("asOf");

const messages = {
  grace: "مرحبًا {client}، هذا تذكير ودّي أن الفاتورة ({amount}) أصبحت مستحقة اليوم ({due}). شكرًا لتعاونكم.",
  gentle: "مرحبًا {client}، فاتورة ({amount}) المستحقة بتاريخ {due} متأخرة {days} يومًا. هل يمكن تأكيد موعد السداد؟",
  firm: "مرحبًا {client}، الفاتورة ({amount}) المستحقة بتاريخ {due} متأخرة {days} يومًا. نرجو السداد أو مشاركة خطة سداد خلال أيام.",
  serious: "مرحبًا {client}، الفاتورة ({amount}) المستحقة بتاريخ {due} متأخرة {days} يومًا. نحتاج موعد سداد واضح هذا الأسبوع لتجنب تعليق التعاملات الجديدة.",
  final: "مرحبًا {client}، الفاتورة ({amount}) المستحقة بتاريخ {due} متأخرة {days} يومًا وما زالت غير مسددة. هذه رسالة إخطار قبل اتخاذ خطوات رسمية لتحصيل المستحق.",
};

let invoices = [];
let currentSummary = null;

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function fillMessage(status, stage) {
  return (messages[stage] ?? messages.gentle)
    .replaceAll("{client}", status.client)
    .replaceAll("{amount}", formatEGP(status.amountPia))
    .replaceAll("{due}", status.dueDate.toISOString().slice(0, 10))
    .replaceAll("{days}", String(Math.max(status.overdueDays ?? 0, 0)));
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = String(text ?? "");
  return div.innerHTML;
}

function render() {
  formError.hidden = true;
  let asOf;
  try {
    asOf = asOfInput.value ? parseISODate(asOfInput.value, "حتى تاريخ") : parseISODate(todayISO(), "حتى تاريخ");
  } catch {
    asOf = parseISODate(todayISO(), "حتى تاريخ");
  }
  try {
    currentSummary = summarize(invoices, asOf);
  } catch (err) {
    listBox.innerHTML = '<p class="error">' + escapeHtml(err && err.message) + "</p>";
    agingBox.innerHTML = "";
    return;
  }
  if (!invoices.length) {
    agingBox.innerHTML = "";
    listBox.innerHTML = '<p class="empty">لا توجد فواتير بعد. أضف فاتورة من الأعلى لتبدأ المتابعة.</p>';
    templateBox.value = "";
    return;
  }
  const bucketLabels = { current: "لم يستحق", "d1-15": "1-15 يوم", "d16-30": "16-30 يوم", "d31-60": "31-60 يوم", d61: "60+ يوم" };
  agingBox.innerHTML = Object.entries(bucketLabels).map(([id, label]) => {
    const b = currentSummary.byBucket[id];
    return `<div class="bucket ${id === "d61" ? "hot" : id === "d31-60" || id === "d16-30" ? "warm" : ""}"><b>${formatEGP(b.pia)}</b><span class="label">${label} (${b.count})</span></div>`;
  }).join("") +
    `<div class="bucket"><b>${formatEGP(currentSummary.overduePia)}</b><span class="label">إجمالي المتأخر</span></div>
     <div class="bucket"><b>${formatEGP(currentSummary.paidPia)}</b><span class="label">المسدد</span></div>`;
  listBox.innerHTML = currentSummary.statuses.map((s, i) => {
    const stage = dunningStage(s.overdueDays);
    const stageLabel = { grace: "مستحق اليوم", gentle: "تذكير لطيف", firm: "متابعة حازمة", serious: "موقف جاد", final: "إخطار نهائي", paid: "مسددة" }[stage];
    return `<div class="inv">
      <div><b>${escapeHtml(s.client)}</b><br><span class="hint">${s.dueDate.toISOString().slice(0, 10)} — ${formatEGP(s.amountPia)}</span></div>
      <div>${s.paid ? "—" : "متأخر " + s.overdueDays + " يومًا"}${s.futurePaymentDate ? '<br><span class="hint">سداد مسجل لاحقًا: ' + s.futurePaymentDate.toISOString().slice(0, 10) + '</span>' : ""}</div>
      <button class="stage" data-stage="${stage}" data-i="${i}" type="button">${stageLabel}</button>
      <button class="del" data-i="${i}" type="button" aria-label="حذف فاتورة ${escapeHtml(s.client)}">حذف</button>
    </div>`;
  }).join("") + `<p class="total-line"><span>إجمالي المفتوح:</span><b>${formatEGP(currentSummary.totalOpenPia)}</b></p>`;
}

listBox.addEventListener("click", (e) => {
  const stageBtn = e.target.closest(".stage");
  const delBtn = e.target.closest(".del");
  if (stageBtn && currentSummary) {
    const s = currentSummary.statuses[Number(stageBtn.dataset.i)];
    templateBox.value = fillMessage(s, dunningStage(s.overdueDays));
    copyState.textContent = "";
  } else if (delBtn) {
    invoices.splice(Number(delBtn.dataset.i), 1);
    render();
  }
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const inv = {
    client: document.getElementById("client").value,
    amount: document.getElementById("amount").value,
    issueDate: document.getElementById("issueDate").value,
    dueDate: document.getElementById("dueDate").value,
    paidDate: document.getElementById("paidDate").value || "",
  };
  try {
    summarize([inv], parseISODate(asOfInput.value || todayISO(), "حتى تاريخ"));
    invoices.push(inv);
    form.reset();
    render();
  } catch (err) {
    formError.textContent = err && err.message ? err.message : "إدخال غير صالح.";
    formError.hidden = false;
  }
});

asOfInput.addEventListener("change", render);

document.getElementById("copyBtn").addEventListener("click", async () => {
  if (!templateBox.value) return;
  try {
    await navigator.clipboard.writeText(templateBox.value);
    copyState.textContent = "تم النسخ.";
  } catch {
    templateBox.select();
    copyState.textContent = "انسخ يدويًا بالتحديد.";
  }
});

document.getElementById("printBtn").addEventListener("click", () => window.print());
document.getElementById("exportBtn").addEventListener("click", () => {
  if (!invoices.length) return;
  const blob = new Blob([JSON.stringify(invoices, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "latepay-invoices.json";
  a.click();
  URL.revokeObjectURL(a.href);
});

asOfInput.value = todayISO();
render();

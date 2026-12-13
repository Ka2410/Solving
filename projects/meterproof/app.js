import { buildObjectionDraft, verifyInvoice } from "./core.js";

const $ = id => document.getElementById(id);
const fields = ["utility", "meterDigits", "prevReading", "currReading", "invoiceConsumption",
  "meterNow", "periodDays", "priorAverage", "estimated", "accountNumber", "invoiceNumber",
  "invoiceDate", "notes"];

function readInputs() {
  return {
    utility: $("utility").value,
    meterDigits: Number($("meterDigits").value),
    previousInvoiceReading: $("prevReading").value,
    currentInvoiceReading: $("currReading").value,
    invoiceConsumption: $("invoiceConsumption").value,
    meterReadingNow: $("meterNow").value,
    actualReadingKnown: $("meterNow").value.trim() !== "",
    billedAsEstimated: $("estimated").checked,
    periodDays: Number($("periodDays").value),
    priorMonthlyAverage: Number($("priorAverage").value),
    accountNumber: $("accountNumber").value,
    invoiceNumber: $("invoiceNumber").value,
    invoiceDate: $("invoiceDate").value,
    notes: $("notes").value,
  };
}

function show(message, kind = "error") {
  const box = $("formError");
  box.textContent = message;
  box.className = `form-error ${kind}`;
  box.hidden = !message;
}

function render(result, data) {
  const panel = $("resultPanel");
  panel.hidden = false;
  const verdict = $("verdict");
  if (result.disputed) {
    verdict.textContent = "الفاتورة تحتاج مراجعة";
    verdict.className = "verdict bad";
  } else {
    verdict.textContent = "لا يوجد تعارض في القراءات";
    verdict.className = "verdict ok";
  }
  const list = $("flags");
  list.replaceChildren();
  for (const flag of result.flags) {
    const li = document.createElement("li");
    li.className = `flag ${flag.severity}`;
    li.textContent = flag.message;
    list.appendChild(li);
  }
  if (result.flags.length === 0) {
    const li = document.createElement("li");
    li.className = "flag ok";
    li.textContent = "الاستهلاك المحسوب من القراءتين يطابق المسجل في الفاتورة.";
    list.appendChild(li);
  }
  panel.dataset.result = JSON.stringify({ invoiceSpread: result.invoiceSpread, recordedConsumption: result.recordedConsumption, disputed: result.disputed, utility: data.utility });
}

$("verifyBtn").addEventListener("click", () => {
  show("");
  const data = readInputs();
  try {
    render(verifyInvoice(data), data);
  } catch (error) {
    show(error instanceof Error ? error.message : "تعذر الفحص.");
    $("resultPanel").hidden = true;
  }
});

$("draftBtn").addEventListener("click", () => {
  show("");
  try {
    $("draft").textContent = buildObjectionDraft(readInputs());
  } catch (error) {
    show(error instanceof Error ? error.message : "تعذر توليد النص.");
  }
});

$("copyBtn").addEventListener("click", async () => {
  const text = $("draft").textContent;
  if (!text) return show("لا يوجد نص لنسخه بعد.");
  try {
    await navigator.clipboard.writeText(text);
    show("تم النسخ إلى الحافظة.", "ok");
  } catch {
    show("النسخ التلقائي مرفوض من المتصفح؛ حدد النص وانسخه يدويًا.");
  }
});

$("printBtn").addEventListener("click", () => window.print());

$("resetBtn").addEventListener("click", () => {
  for (const id of fields) {
    const el = $(id);
    if (el.type === "checkbox") el.checked = false;
    else if (id !== "meterDigits" && id !== "utility") el.value = "";
  }
  $("draft").textContent = "";
  $("resultPanel").hidden = true;
  show("");
});

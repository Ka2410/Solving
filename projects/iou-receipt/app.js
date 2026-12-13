import { buildReceipt, serializeReceipt } from "./core.js";

const $ = id => document.getElementById(id);

function show(message, kind = "error") {
  const box = $("formError");
  box.textContent = message;
  box.className = `form-error ${kind}`;
  box.hidden = !message;
}

function readData() {
  return {
    kind: $("kind").value,
    amount: $("amount").value,
    payer: $("payer").value,
    receiver: $("receiver").value,
    date: $("date").value,
    purpose: $("purpose").value,
    reference: $("reference").value,
  };
}

$("kind").addEventListener("change", () => {
  $("payerLabel").textContent = $("kind").value === "قبض" ? "الدافع / المسلّم" : "المستفيد / المنفذ";
});

$("buildBtn").addEventListener("click", () => {
  show("");
  try {
    $("output").textContent = serializeReceipt(buildReceipt(readData()));
    $("resultPanel").hidden = false;
  } catch (error) {
    $("resultPanel").hidden = true;
    show(error instanceof Error ? error.message : "تعذر توليد السند.");
  }
});

$("copyBtn").addEventListener("click", async () => {
  const text = $("output").textContent;
  if (!text) return show("ولّد السند أولًا.");
  try {
    await navigator.clipboard.writeText(text);
    show("تم النسخ.", "ok");
  } catch {
    show("النسخ التلقائي مرفوض؛ حدد النص وانسخه يدويًا.");
  }
});

$("printBtn").addEventListener("click", () => window.print());

$("resetBtn").addEventListener("click", () => {
  for (const id of ["amount", "payer", "receiver", "date", "purpose", "reference"]) $(id).value = "";
  $("output").textContent = "";
  $("resultPanel").hidden = true;
  show("");
});

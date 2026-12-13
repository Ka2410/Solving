import { buildBankTimeline } from "./engine.mjs";

const form = document.querySelector("#timeline-form");
const output = document.querySelector("#output");
const message = document.querySelector("#message");
let packet = "";

function update() {
  try {
    packet = buildBankTimeline(Object.fromEntries(new FormData(form)));
    output.textContent = packet;
    output.classList.add("ready");
    message.textContent = "المعاينة اتحدّثت في متصفحك فقط.";
    document.querySelector("#copy").disabled = false;
    document.querySelector("#download").disabled = false;
  } catch (error) {
    packet = "";
    output.textContent = "أضف تاريخ الشكوى أو المرجع أو خطوة المتابعة لعرض الخط الزمني.";
    output.classList.remove("ready");
    message.textContent = error.message;
    document.querySelector("#copy").disabled = true;
    document.querySelector("#download").disabled = true;
  }
}

form.addEventListener("input", update);
form.addEventListener("change", update);
document.querySelector("#copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(packet); message.textContent = "تم نسخ المذكرة."; }
  catch { message.textContent = "تعذر النسخ تلقائيًا؛ حدّد نص المعاينة وانسخه."; }
});
document.querySelector("#download").addEventListener("click", () => {
  const blob = new Blob([packet], { type: "text/plain;charset=utf-8" });
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "bank-complaint-timeline.txt" });
  link.click(); URL.revokeObjectURL(link.href);
});
document.querySelector("#clear").addEventListener("click", () => { form.reset(); update(); message.textContent = "اتمسحت المدخلات من الصفحة."; });
update();

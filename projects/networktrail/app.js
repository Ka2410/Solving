import { prepareNetworkCase } from "./engine.mjs";

const form = document.querySelector("#case-form");
const preview = document.querySelector("#preview");
const status = document.querySelector("#status");
let prepared = null;

function render() {
  try {
    prepared = prepareNetworkCase(Object.fromEntries(new FormData(form)));
    preview.textContent = prepared.text;
    document.querySelector("#meter").textContent = prepared.ready ? "الملخص مكتمل مبدئيًا" : `قائمة تجهيز: ${prepared.missing.length} نقاط متبقية`;
    document.querySelector("#meter").classList.toggle("done", prepared.ready);
    document.querySelector("#copy").disabled = false;
    document.querySelector("#download").disabled = false;
  } catch (error) {
    prepared = null;
    preview.textContent = "ابدأ بكتابة ما حدث؛ سيظهر ملخصك هنا.";
    document.querySelector("#meter").textContent = error.message;
    document.querySelector("#copy").disabled = true;
    document.querySelector("#download").disabled = true;
  }
}

form.addEventListener("input", render);
form.addEventListener("change", render);
document.querySelector("#copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(prepared.text); status.textContent = "تم نسخ الملخص."; }
  catch { status.textContent = "تعذر النسخ؛ حدّد المعاينة وانسخها يدويًا."; }
});
document.querySelector("#download").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([prepared.text], { type: "text/plain;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "telecom-complaint-notes.txt" });
  a.click(); URL.revokeObjectURL(url);
});
document.querySelector("#clear").addEventListener("click", () => { form.reset(); render(); status.textContent = "اتمسحت البيانات من الصفحة."; });
render();

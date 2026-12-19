// زيارتك — واجهة حساب تكلفة الزيارة.
import { GEM_PRICES_2026, visitTotal, shareText } from "./core.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("ar-EG").format(n);

const inputs = GEM_PRICES_2026.categories.map((c) => c.id);

function readCounts() {
  const counts = {};
  inputs.forEach((id) => (counts[id] = $(id).value));
  return counts;
}

function render() {
  try {
    const result = visitTotal(readCounts());
    $("out").innerHTML = result.rows.map((r) =>
      "<tr><td>" + r.label + "</td><td>" + fmt(r.count) + "</td><td>" + fmt(r.egp) + " ج</td><td>" + fmt(r.subtotal) + " ج</td></tr>"
    ).join("");
    $("total").textContent = "الإجمالي: " + fmt(result.total) + " جنيه عن " + fmt(result.visitors) + " زائر";
    $("share").textContent = shareText(result);
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
    $("out").innerHTML = ""; $("total").textContent = ""; $("share").textContent = "";
  }
}

GEM_PRICES_2026.categories.forEach((c) => {
  const field = document.createElement("div");
  field.className = "field";
  const label = document.createElement("label");
  label.htmlFor = c.id;
  label.textContent = c.label + " — " + fmt(c.egp) + " ج";
  const input = document.createElement("input");
  input.type = "number"; input.min = "0"; input.step = "1"; input.id = c.id; input.value = "0";
  field.append(label, input);
  $("fields").appendChild(field);
});
$("pricesDate").textContent = "الأسعار المعبأة من قرار 1 نوفمبر 2026 — عدّل الأعداد فقط؛ إن تغيرت الأسعار فحدّث ملف core.js أو انتظر تحديثًا.";
document.addEventListener("input", render);
render();
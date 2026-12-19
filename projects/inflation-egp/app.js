// مقياس الجنيه — واجهة احتساب فقدان القيمة الشرائية.
import { SOURCED_RATES, compound, reverse, averageAnnualRate, lossPercent } from "./core.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 1 }).format(n);

function render() {
  try {
    const selected = SOURCED_RATES
      .map((r, i) => ({ ...r, checked: $("r" + i).checked }))
      .filter((r) => r.checked);
    if (selected.length === 0) throw new RangeError("اختر فترة واحدة على الأقل.");
    const percents = selected.map((r) => r.percent);
    const amount = Number($("amount").value);
    const after = compound(amount, percents);
    $("after").textContent = fmt(amount) + " ج تصبح قوتها الشرائية المكافئة نحو " + fmt(after) + " ج عبر الفترات المختارة.";
    $("loss").textContent = "أي أن " + fmt(lossPercent(percents)) + "% من قوتها الشرائية ذابت.";
    $("avg").textContent = "المعدل السنوي المكافئ المركب: " + fmt(averageAnnualRate(percents)) + "% (تقديري لعدم تساوى أطوال الفترات).";
    const target = $("target").value;
    if (String(target).trim() !== "") {
      $("before").textContent = "المبلغ الذي يعادل " + fmt(Number(target)) + " ج اليوم قبل هذه الفترات كان نحو " + fmt(reverse(Number(target), percents)) + " ج.";
    } else {
      $("before").textContent = "";
    }
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("amount").value = 1000;
const list = $("rates");
SOURCED_RATES.forEach((r, i) => {
  const row = document.createElement("label");
  row.className = "rate";
  const cb = document.createElement("input");
  cb.type = "checkbox"; cb.id = "r" + i; cb.checked = r.kind === "annual" && r.from !== "2025-11";
  const span = document.createElement("span");
  span.textContent = r.from + " ← " + r.to + " : +" + r.percent + "% (" + (r.kind === "annual" ? "سنوي" : "شهري") + ") — " + r.source;
  row.appendChild(cb); row.appendChild(span);
  list.appendChild(row);
});
list.addEventListener("change", render);
$("amount").addEventListener("input", render);
$("target").addEventListener("input", render);
render();

// متى أبدّل — واجهة قرار الاستبدال.
import { PAYBACK_DEFAULTS, annualCost, annualSavingsEgp, paybackYears, verdict } from "./core.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 1 }).format(n);

function render() {
  try {
    const oldW = Number($("oldW").value);
    const newW = Number($("newW").value);
    const hours = Number($("hours").value);
    const tariff = Number($("tariff").value);
    const diff = Number($("diff").value);
    const oldCost = annualCost(oldW, hours, tariff);
    const newCost = annualCost(newW, hours, tariff);
    const savings = annualSavingsEgp(oldW, newW, hours, tariff);
    $("oldCost").textContent = "الجهاز القديم: " + fmt(oldCost) + " ج سنويًا";
    $("newCost").textContent = "الجهاز الجديد: " + fmt(newCost) + " ج سنويًا";
    $("savings").textContent = savings > 0 ? "الوفر السنوي: " + fmt(savings) + " ج" : "لا وفر: الجهاز الجديد يستهلك ما يعادله أو أكثر.";
    const pb = paybackYears(diff, savings);
    $("payback").textContent = pb === null ? "—" : "الاسترداد خلال نحو " + fmt(pb) + " سنة";
    const v = verdict(pb);
    $("card").className = "results " + v.level;
    $("verdict").textContent = v.text;
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("oldW").value = 250;
$("newW").value = 150;
$("hours").value = PAYBACK_DEFAULTS.hoursPerDay;
$("tariff").value = PAYBACK_DEFAULTS.egpPerKwh;
$("diff").value = 3000;
["oldW", "newW", "hours", "tariff", "diff"].forEach((id) => $(id).addEventListener("input", render));
$("note").textContent = "سعر الكيلووات المعجّل تقدير متوسط بعد زيادة أغسطس 2026 (~12%)؛ الشرائح التصاعدية تعني أن وفر التوفير أكبر لمن في شرائح عليا. اقرأ القدرة الاسمية من لوحة الجهاز.";
render();

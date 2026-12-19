// عمر الإطار — واجهة فك رمز DOT.
import { TIRE_AGE_GUIDANCE, ageVerdict } from "./core.js";

const $ = (id) => document.getElementById(id);

function render() {
  try {
    const v = ageVerdict($("dot").value);
    if (!v.valid) {
      ["made", "age", "verdict"].forEach((id) => { $(id).textContent = ""; });
      $("err").textContent = v.reason;
      $("card").className = "results";
      return;
    }
    $("made").textContent = "أسبوع التصنيع: " + v.week + " من سنة " + v.year + " (تقريبًا " + v.madeIso + ")";
    $("age").textContent = "عمره الآن: " + v.yearsDisplay + " سنة و" + v.monthsRemainder + " شهرًا";
    $("verdict").textContent = v.message;
    $("card").className = "results " + v.level;
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("dot").addEventListener("input", render);
$("limits").textContent = "بدء الحذر بعد " + TIRE_AGE_GUIDANCE.cautionYears + " سنوات، والاستبدال بعد " + TIRE_AGE_GUIDANCE.replaceYears + "، والحد المطلق " + TIRE_AGE_GUIDANCE.absoluteYears + ".";
render();

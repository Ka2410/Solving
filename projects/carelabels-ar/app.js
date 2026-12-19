// دليل العناية — واجهة ترجمة الرموز.
import { careSummary, CARE_CONSTANTS } from "./core.js";

const $ = (id) => document.getElementById(id);
const val = (id) => $(id).value;

function render() {
  try {
    const washSel = val("washTemp");
    const input = {};
    if (washSel !== "") input.wash = {
      maxTemp: Number(washSel),
      bars: Number(val("washBars")),
      handWash: $("handWash").checked,
    };
    if (val("bleach") !== "") input.bleach = val("bleach");
    if (val("dry") !== "") input.dry = val("dry");
    if (val("iron") !== "") input.iron = Number(val("iron"));
    if (val("dryClean") !== "") input.dryClean = val("dryClean");
    const result = careSummary(input);
    $("out").innerHTML = result.steps.map((s) =>
      "<li><strong>" + s.area + ":</strong> " + s.text + "</li>"
    ).join("");
    $("warn").textContent = result.warnings > 0
      ? "تنبيهات خاصة: " + result.warnings + " تعليمات تحتاج انتباهًا."
      : "لا قيود خاصة على هذه القطعة.";
    $("std").textContent = "الترميز المرجعي: " + result.standard;
    $("err").textContent = "";
  } catch (err) {
    $("out").textContent = "";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

["washTemp", "washBars", "handWash", "bleach", "dry", "iron", "dryClean"].forEach((id) => {
  $(id).addEventListener("change", render);
  $(id).addEventListener("input", render);
});
$("example").textContent = "مثال: حوض برقم 40 وشرطة = غسيل لطيف عند 40°م؛ مثلث مشطوب = لا مبيض؛ مربع بدائرة مشطوبة = لا مجفف.";
render();

// نقطتي — واجهة حساب الدرجة المطلوبة.
import { requiredFinal, projectedFinal, weightedTotal } from "./core.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(n);

function render() {
  try {
    const current = Number($("current").value);
    const target = Number($("target").value);
    const weight = Number($("weight").value);
    const r = requiredFinal(current, target, weight);
    $("card").className = "results " + (r.feasible ? "ok" : "bad");
    $("required").textContent = r.feasible
      ? (r.required === 0 ? "هدفك مضمون بالفعل." : "تحتاج نحو " + fmt(r.required) + "% في النهائي.")
      : "الهدف غير ممكن بهذه الأرقام.";
    $("message").textContent = r.message;
    const expected = $("expected").value;
    if (String(expected).trim() !== "") {
      const proj = projectedFinal(current, Number(expected), weight);
      $("projected").textContent = "لو أخذت " + fmt(Number(expected)) + "% في النهائي فمجموعك المتوقع: " + fmt(proj) + "%.";
    } else {
      $("projected").textContent = "";
    }
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("current").value = 78;
$("target").value = 85;
$("weight").value = 40;
["current", "target", "weight", "expected"].forEach((id) => $(id).addEventListener("input", render));
$("note").textContent = "أدخل النسب كما تعلنها مؤسستك؛ الأوزان تختلف بين الجامعات والمدارس ولا توجد معايرة موحدة هنا.";
render();

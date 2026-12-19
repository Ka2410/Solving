// مكيفي — واجهة تحديد المقاس والتكلفة.
import { sizeBtu, suggestedUnit, runningCost } from "./core.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(n);

function render() {
  try {
    const s = sizeBtu({ areaM2: $("area").value, sun: $("sun").value, occupants: $("occupants").value || 2, kitchen: $("kitchen").checked });
    $("size").textContent = "الاحتياج التقديري: " + fmt(s.btu) + " BTU/ساعة (المقاس التجاري المقترح: " + fmt(suggestedUnit(s.btu)) + " BTU)";
    $("detail").textContent = "التفصيل: " + fmt(s.sqft) + " قدمًا مربعًا، حساب دقيق " + fmt(s.exactBtu) + " BTU مقرّب لأقرب 500.";
    const eer = $("eer").value;
    const hours = $("hours").value;
    const tariff = $("tariff").value;
    if (eer !== "" && hours !== "" && tariff !== "") {
      const r = runningCost(suggestedUnit(s.btu), eer, hours, tariff);
      $("cost").textContent = "التشغيل: " + fmt(r.kwPerHour) + " ك.و.س/ساعة — " + fmt(r.costPerDay) + " ج/يوم — نحو " + fmt(r.costPerMonth) + " ج/شهر";
    } else {
      $("cost").textContent = "أدخل EER وساعات التشغيل والتعرفة لحساب تكلفة التشغيل.";
    }
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
    $("size").textContent = ""; $("detail").textContent = ""; $("cost").textContent = "";
  }
}

$("tariffNote").textContent = "التعرفة الكهربائية ترتفع بتدرج الشرائح؛ استخدم المعدل الحدي من فاتورتك (آخر شريحة تدخلها).";
["area", "sun", "occupants", "kitchen", "eer", "hours", "tariff"].forEach((id) => $(id).addEventListener("input", render));
$("kitchen").addEventListener("change", render);
render();
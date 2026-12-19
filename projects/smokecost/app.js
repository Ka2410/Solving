// كلفة الدخان — واجهة دفتر المصاريف.
import { weeklyCost, monthlyCost, yearlyCost, multiYearCost, priceHikeExtraPerYear, quitSavings } from "./core.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 0 }).format(n);

function render() {
  try {
    const packs = Number($("packs").value);
    const price = Number($("price").value);
    $("weekly").textContent = fmt(weeklyCost(packs, price)) + " ج أسبوعيًا";
    $("monthly").textContent = fmt(monthlyCost(packs, price)) + " ج شهريًا";
    $("yearly").textContent = fmt(yearlyCost(packs, price)) + " ج سنويًا";
    $("five").textContent = "خمس سنوات: " + fmt(multiYearCost(5, packs, price)) + " ج";
    const oldP = $("oldPrice").value;
    if (String(oldP).trim() !== "") {
      const extra = priceHikeExtraPerYear(Number(oldP), price, packs);
      $("hike").textContent = extra > 0
        ? "الزيادة عن السعر القديم تكلّفك " + fmt(extra) + " ج إضافية سنويًا."
        : "لا زيادة عن السعر القديم المدخل.";
    } else {
      $("hike").textContent = "";
    }
    $("quit").textContent = "إيقاف العادة لمدة سنة يوفر نحو " + fmt(quitSavings(12, packs, price)) + " ج.";
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("packs").value = 1;
$("price").value = 60;
["packs", "price", "oldPrice"].forEach((id) => $(id).addEventListener("input", render));
$("note").textContent = "حدود شرائح الأسعار الخاضعة لضريبة الجدول ارتفعت سنويًا 12% بدءًا من 5 نوفمبر 2026، تليها زيادات إنتاج متوقعة؛ أدخل السعر الذي تشتري به فعلًا.";
render();

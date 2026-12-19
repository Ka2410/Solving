// خزّان — واجهة تخطيط الخزان.
import { WHO_WATER_LEVELS, dailyNeedLitres, tankSizeLitres, daysRemaining, tankerLoadsNeeded, tankerCostPerM3, annualTankerCost } from "./core.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 1 }).format(n);

function render() {
  try {
    const people = Number($("people").value);
    const perPerson = Number($("perPerson").value);
    const autonomy = Number($("autonomy").value);
    const need = dailyNeedLitres(people, perPerson);
    const tank = tankSizeLitres(people, perPerson, autonomy);
    $("need").textContent = fmt(need) + " لترًا يوميًا لأسرتك";
    $("tank").textContent = "خزان مقترح: " + fmt(tank) + " لتر (" + fmt(tank / 1000) + " م³) لاستقلال " + fmt(autonomy) + " يوم";
    const current = $("current").value;
    if (String(current).trim() !== "") {
      const days = daysRemaining(Number(current), need);
      const gap = Math.max(0, tank - Number(current));
      const loads = tankerLoadsNeeded(gap, Number($("tanker").value) || 5000);
      $("days").textContent = "المخزون الحالي يكفي نحو " + fmt(days) + " يومًا" + (gap > 0 ? "؛ الناقص " + fmt(gap) + " لتر = " + loads + " تعبئة تانكرة." : "؛ الخزان مكتمل.");
    } else {
      $("days").textContent = "";
    }
    const price = $("price").value;
    if (String(price).trim() !== "") {
      const perM3 = tankerCostPerM3(Number(price), Number($("tanker").value));
      const yearly = annualTankerCost(Number($("fillsMonth").value) || 0, Number(price));
      $("cost").textContent = fmt(perM3) + " ج لكل م³ بالتانكرة؛ الإنفاق السنوي على التعبئات الحالية نحو " + fmt(yearly) + " ج.";
    } else {
      $("cost").textContent = "";
    }
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("people").value = 5;
$("perPerson").value = WHO_WATER_LEVELS.intermediateLitresPerPerson;
$("autonomy").value = 2;
$("tanker").value = 5000;
["people", "perPerson", "autonomy", "current", "tanker", "price", "fillsMonth"].forEach((id) => $(id).addEventListener("input", render));
$("who").textContent = "مستويات WHO: أساسي 20 لترًا/فرد، متوسط 50، مريح 100+. المعبأ حاليًا 50. راجع المصدر في README.";
render();

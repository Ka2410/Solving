// بوتاجازي — واجهة حساب تكلفة البوتاجاز ومقارنة الأسطوانات.
import { EGYPT_BUTAGAZ_2026_12, KWH_PER_KG_LPG, pricePerKg, monthlyCost, compareCylinders, weeksLeft } from "./core.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(n);

function render() {
  try {
    const weekly = Number($("weeklyKg").value);
    const rows = compareCylinders([
      { kg: Number($("kgS").value), egp: Number($("egpS").value) },
      { kg: Number($("kgL").value), egp: Number($("egpL").value) },
    ]);
    $("out").innerHTML = rows.map((r) =>
      "<tr" + (r.isBest ? ' class="best"' : "") + ">" +
      "<td>" + fmt(r.kg) + " كجم</td>" +
      "<td>" + fmt(r.egp) + " ج</td>" +
      "<td>" + fmt(r.perKg) + " ج/كجم" + (r.isBest ? " ★" : "") + "</td>" +
      "<td>" + (r.savingVsWorst > 0.001 ? fmt(r.savingVsWorst) + " ج/كجم أرخص" : "—") + "</td>" +
      "</tr>"
    ).join("");
    const perKg = pricePerKg($("egpS").value, $("kgS").value);
    const month = monthlyCost(weekly, perKg);
    $("monthly").textContent = fmt(month) + " ج شهريًا (" + fmt(weekly) + " كجم/أسبوع)";
    $("energy").textContent = "الطاقة المكافئة: " + fmt(weekly * KWH_PER_KG_LPG) + " ك.و.س/أسبوع";
    const left = $("kgLeft").value;
    if (left !== "") {
      const w = weeksLeft(left, weekly);
      $("left").textContent = "الأسطوانة تكفي نحو " + w + (w === 1 ? " أسبوع" : " أسابيع");
    } else {
      $("left").textContent = "";
    }
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("egpS").value = EGYPT_BUTAGAZ_2026_12.cylinders[0].egp;
$("kgS").value = EGYPT_BUTAGAZ_2026_12.cylinders[0].kg;
$("egpL").value = EGYPT_BUTAGAZ_2026_12.cylinders[1].egp;
$("kgL").value = EGYPT_BUTAGAZ_2026_12.cylinders[1].kg;
$("weeklyKg").value = 1.5;
["egpS", "kgS", "egpL", "kgL", "weeklyKg", "kgLeft"].forEach((id) => $(id).addEventListener("input", render));
$("priceDate").textContent = "الأسعار المعبأة مبدئيًا من قرار لجنة التسعير بتاريخ " + EGYPT_BUTAGAZ_2026_12.effectiveFrom;
render();

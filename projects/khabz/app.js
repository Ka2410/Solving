// خبز — الواجهة.
import { fromFlour, toPercents, flourForTarget } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 });

function render() {
  try {
    const r = fromFlour({
      flour: $("flour").value, hydration: $("hydration").value, salt: $("salt").value,
      yeast: $("yeast").value, oil: $("oil").value, sugar: $("sugar").value
    });
    $("totalDough").textContent = nf.format(r.totalDough) + " جم";
    $("water").textContent = nf.format(r.water) + " جم";
    $("saltOut").textContent = nf.format(r.salt) + " جم";
    $("yeastOut").textContent = nf.format(r.yeast) + " جم";
    $("oilOut").textContent = nf.format(r.oil) + " جم";
    $("sugarOut").textContent = nf.format(r.sugar) + " جم";
    $("adv").textContent = r.advisory || "";
    $("adv").className = "verdict " + (r.advisory ? "warn" : "");
    $("err").textContent = "";
  } catch (err) {
    ["totalDough", "water", "saltOut", "yeastOut", "oilOut", "sugarOut"].forEach((id) => ($(id).textContent = "—"));
    $("adv").textContent = "";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
  target(); readRecipe();
}

function target() {
  try {
    const f = flourForTarget({
      targetTotal: $("targetTotal").value, hydration: $("hydration").value,
      salt: $("salt").value, yeast: $("yeast").value, oil: $("oil").value, sugar: $("sugar").value
    });
    $("flourNeed").textContent = "تحتاج دقيقًا: " + nf.format(f) + " جم (وبنسبك الحالية).";
    $("flourNeed").className = "verdict ok";
  } catch (e) { $("flourNeed").textContent = ""; }
}

function readRecipe() {
  try {
    const p = toPercents({ flour: $("wFlour").value, water: $("wWater").value, salt: $("wSalt").value });
    $("readOut").textContent = "وصفتك: ترطيب " + nf.format(p.hydration) + "٪ — ملح " + nf.format(p.saltPct) + "٪.";
    $("readOut").className = "verdict ok";
  } catch (e) { $("readOut").textContent = ""; }
}

["flour", "hydration", "salt", "yeast", "oil", "sugar", "targetTotal", "wFlour", "wWater", "wSalt"].forEach((id) => $(id).addEventListener("input", render));
render();

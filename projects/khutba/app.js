// خُطبة — الواجهة.
import { estimate } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG");

function render() {
  try {
    const r = estimate($("text").value, $("wpm").value);
    $("words").textContent = nf.format(r.words);
    $("clock").textContent = r.clock;
    $("secs").textContent = nf.format(r.sec) + " ثانية";
    const budget = $("budget").value;
    if (String(budget).trim() !== "") {
      const limitSec = Number(budget) * 60;
      $("budgetRow").hidden = false;
      $("budgetOut").textContent = "الحد: " + nf.format(limitSec) + " ث";
      const diff = limitSec - r.sec;
      $("verdict").textContent = diff >= 0
        ? "داخل الحد بهامش " + nf.format(diff) + " ثانية."
        : "يتجاوز الحد بـ" + nf.format(-diff) + " ثانية — اختصر نحو " + nf.format(Math.max(0, Math.round(-diff / 60 * $("wpm").value))) + " كلمة.";
      $("verdict").className = "verdict " + (diff >= 0 ? "ok" : "bad");
    } else {
      $("budgetRow").hidden = true;
      $("budgetOut").textContent = "—";
      $("verdict").textContent = "";
    }
    $("err").textContent = "";
  } catch (err) {
    ["words", "clock", "secs"].forEach((id) => ($(id).textContent = "—"));
    $("budgetRow").hidden = true;
    $("verdict").textContent = "";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("text").addEventListener("input", render);
$("wpm").addEventListener("input", render);
$("budget").addEventListener("input", render);
render();

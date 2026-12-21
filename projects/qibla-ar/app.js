// قِبلة — الواجهة.
import { qiblaBearing, distanceKm, compassName } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 });

function render() {
  try {
    const la = $("lat").value, lo = $("lng").value;
    if (String(la).trim() === "" || String(lo).trim() === "") throw new Error("أدخل خطي العرض والطول.");
    const b = qiblaBearing(la, lo);
    $("bearing").textContent = nf.format(b) + "°";
    $("compass").textContent = compassName(b);
    $("dist").textContent = nf.format(distanceKm(la, lo)) + " كم";
    $("err").textContent = "";
  } catch (err) {
    ["bearing", "compass", "dist"].forEach((id) => ($(id).textContent = "—"));
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("lat").addEventListener("input", render);
$("lng").addEventListener("input", render);
document.querySelectorAll("[data-example]").forEach((btn) => btn.addEventListener("click", () => {
  const parts = btn.dataset.example.split(",");
  $("lat").value = parts[0];
  $("lng").value = parts[1];
  render();
}));
render();

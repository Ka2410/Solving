// دهاني — الواجهة.
import { paintNeeds, costOf, DEFAULT_COVERAGE } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(n);

function render() {
  try {
    const r = paintNeeds({
      length: $("len").value, width: $("wid").value, height: $("hei").value,
      doors: $("doors").value || 0, windows: $("wins").value || 0,
      coats: $("coats").value, coverage: $("cov").value || DEFAULT_COVERAGE,
      wastePct: $("waste").value || 0, ceiling: $("ceil").checked, canSize: $("can").value || 5
    });
    $("walls").textContent = nf(r.net) + " م²";
    $("area").textContent = nf(r.area) + " م²";
    $("liters").textContent = nf(r.liters) + " لتر";
    $("waste").textContent = nf(r.withWaste) + " لتر";
    $("cans").textContent = nf(r.cans) + " عبوة";
    const p = $("price").value;
    $("cost").textContent = String(p).trim() !== "" ? nf(costOf(r, p)) + " ج" : "—";
    $("err").textContent = "";
  } catch (err) {
    ["walls", "area", "liters", "waste", "cans", "cost"].forEach((id) => ($(id).textContent = "—"));
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

["len", "wid", "hei", "doors", "wins", "coats", "cov", "waste", "can", "price"].forEach((id) => $(id).addEventListener("input", render));
$("ceil").addEventListener("change", render);
$("cov").placeholder = DEFAULT_COVERAGE;
render();

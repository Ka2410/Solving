// طابخي — واجهة مقارنة تكلفة الطبخ: كهرباء (حث) مقابل بوتاجاز.
import { compareCooking, EGYPT_REFS_2026, EFFICIENCY } from "./core.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 3 }).format(n);

function render() {
  try {
    const r = compareCooking({
      liters: $("liters").value,
      fromC: $("fromC").value,
      toC: $("toC").value,
      elecPricePerKwh: $("elec").value,
      gasPricePerKg: $("gas").value,
    });
    $("out").innerHTML =
      "<tr><td>طاقة تسخين الماء نفسها</td><td>" + fmt(r.useful) + " ك.و.س</td></tr>" +
      "<tr class=\"best\"><td>كهرباء بالحثّ (كفاءة " + fmt(EFFICIENCY.induction * 100) + "%)</td><td>" + fmt(r.induction) + " ج</td></tr>" +
      "<tr><td>بوتاجاز (كفاءة " + fmt(EFFICIENCY.gas * 100) + "%)</td><td>" + fmt(r.gas) + " ج</td></tr>" +
      "<tr><td>الأرخص</td><td>" + (r.cheaper === "induction" ? "كهرباء الحثّ" : "بوتاجاز") + " بفرق " + fmt(r.diff) + " ج</td></tr>";
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("liters").value = 2;
$("fromC").value = 25;
$("toC").value = 100;
$("elec").value = EGYPT_REFS_2026.elecPerKwh;
$("gas").value = EGYPT_REFS_2026.gasPerKg;
["liters", "fromC", "toC", "elec", "gas"].forEach((id) => $(id).addEventListener("input", render));
render();

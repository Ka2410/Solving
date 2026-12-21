// مولدي — واجهة حساب تكلفة كهرباء المولد.
import { EGYPT_DIESEL_2026_12, costPerKwh, hoursCost, vsGrid } from "./core.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(n);

function render() {
  try {
    const lph = $("lph").value;
    const price = $("price").value || EGYPT_DIESEL_2026_12.egpPerLiter;
    const kw = $("kw").value;
    const load = $("load").value || 100;
    const grid = $("grid").value;
    const per = costPerKwh(lph, price, kw, load);
    $("per").textContent = "تكلفة الكيلووات من المولد: " + fmt(per) + " ج";
    const gridCmp = grid !== "" ? vsGrid(per, grid) : null;
    $("cmp").textContent = gridCmp ? gridCmp.verdict : "أدخل تعرفة الشبكة من فاتورتك للمقارنة.";
    const hours = $("hours").value;
    const h = hours !== "" ? hoursCost(lph, price, kw, load, hours) : null;
    $("hoursOut").textContent = h ? "تشغيل " + fmt(h.hours) + " ساعة يكلف: " + fmt(h.total) + " ج" : "";
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
    $("per").textContent = ""; $("cmp").textContent = ""; $("hoursOut").textContent = "";
  }
}

$("price").value = EGYPT_DIESEL_2026_12.egpPerLiter;
$("fuelDate").textContent = "سعر السولار المعبأ: " + EGYPT_DIESEL_2026_12.egpPerLiter + " ج/لتر من قرار 10 ديسمبر 2026 (كان " + EGYPT_DIESEL_2026_12.previousEgpPerLiter + " ج) — عدّله عند أي تحريك جديد.";
["lph", "price", "kw", "load", "grid", "hours"].forEach((id) => $(id).addEventListener("input", render));
render();
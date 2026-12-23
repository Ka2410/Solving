// حديد — الواجهة.
import { rebarWeight, weightTable } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 });

function render() {
  try {
    const r = rebarWeight({ diameterMm: $("diameterMm").value, lengthM: $("lengthM").value, count: $("count").value });
    $("total").textContent = nf.format(r.total) + " كجم";
    $("kgPerM").textContent = nf.format(r.kgPerM) + " كجم/م";
    $("perBar").textContent = nf.format(r.perBar) + " كجم";
    $("err").textContent = "";
  } catch (err) {
    ["total", "kgPerM", "perBar"].forEach((id) => ($(id).textContent = "—"));
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

function renderTable() {
  const tb = document.querySelector("#tbl tbody");
  tb.textContent = "";
  for (const row of weightTable()) {
    const tr = document.createElement("tr");
    const a = document.createElement("th"); a.scope = "row"; a.textContent = nf.format(row.d);
    const b = document.createElement("td"); b.textContent = nf.format(row.kgPerM);
    const c = document.createElement("td"); c.textContent = nf.format(Math.round(row.kgPerM * 12 * 100) / 100);
    tr.append(a, b, c); tb.append(tr);
  }
}

["diameterMm", "lengthM", "count"].forEach((id) => $(id).addEventListener("input", render));
renderTable();
render();

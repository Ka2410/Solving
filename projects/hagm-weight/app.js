// وزنك الحجمي — الواجهة.
import { compareDivisors, DIVISOR_LABELS } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(n);

function render() {
  try {
    const rows = compareDivisors({
      length: $("len").value, width: $("wid").value, height: $("hei").value,
      qty: $("qty").value || 1, actualKg: $("act").value
    });
    $("out").innerHTML = rows.map((r) =>
      "<tr" + (r.chargeableKg === Math.min(...rows.map((x) => x.chargeableKg)) ? " class=\"best\"" : "") + ">" +
      "<td>" + r.label + "</td><td>" + nf(r.volumetricKg) + "</td>" +
      "<td>" + nf(r.chargeableKg) + "</td><td>" + (r.basis === "volumetric" ? "حجمي" : "فعلي") + "</td></tr>"
    ).join("");
    $("cbm").textContent = nf(rows[0].cbm) + " م³";
    $("err").textContent = "";
  } catch (err) {
    $("out").innerHTML = "";
    $("cbm").textContent = "—";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

["len", "wid", "hei", "qty", "act"].forEach((id) => $(id).addEventListener("input", render));
render();

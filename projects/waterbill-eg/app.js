import { waterBill } from "./core.js";

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function fmt(x) {
  return Number(x).toLocaleString("ar-EG", { maximumFractionDigits: 2 });
}

function run() {
  const out = $("out");
  out.hidden = false;
  try {
    const tiers = [];
    for (let i = 1; i <= 4; i++) {
      const capRaw = $("cap" + i).value.trim();
      const priceRaw = $("price" + i).value.trim();
      if (priceRaw === "") continue;
      tiers.push({ upTo: capRaw === "" ? Infinity : Number(capRaw), price: Number(priceRaw) });
    }
    const r = waterBill({
      m3: $("m3").value,
      tiers,
      sewagePercent: $("sewage").value || 0,
      vatPercent: $("vat").value || 0,
    });
    const rows = r.rows.map((t) =>
      "<tr><td>" + (t.upTo === Infinity ? "أكثر من الشريحة السابقة" : "حتى " + fmt(t.upTo) + " م³") + "</td><td>" + fmt(t.volume) + " م³</td><td>" + fmt(t.price) + "</td><td>" + fmt(t.charge) + "</td></tr>"
    ).join("");
    out.innerHTML = '<div class="verdict">قيمة مياه الشرب: <b>' + fmt(r.water) + "</b> جنيه" +
      (r.sewageCharge > 0 ? " + صرف صحي " + fmt(r.sewageCharge) : "") +
      (r.vatCharge > 0 ? " + ضريبة " + fmt(r.vatCharge) : "") +
      " = <b>" + fmt(r.total) + "</b> جنيه تقديرًا لهذا الشهر.</div>" +
      '<table class="plan-table"><thead><tr><th>الشريحة</th><th>الحجم</th><th>سعر المتر</th><th>القيمة</th></tr></thead><tbody>' + rows + "</tbody></table>" +
      '<p class="hint">تقدير تعليمي: رسوم الصرف والخدمة والضريبة تختلف بين المحافظات؛ اضبط النسبتين من فاتورتك الفعلية.</p>';
  } catch (err) {
    out.innerHTML = '<div class="verdict error">' + esc(err.message) + "</div>";
  }
}

$("calc").addEventListener("click", run);

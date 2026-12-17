import { printCost } from "./core.js";

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function fmt(x) {
  return Number(x).toLocaleString("ar-EG", { maximumFractionDigits: 2 });
}

function row(label, value) {
  return "<tr><td>" + esc(label) + "</td><td>" + fmt(value) + "</td></tr>";
}

function run() {
  const out = $("out");
  out.hidden = false;
  try {
    const r = printCost({
      weightG: $("weight").value,
      filamentPricePerKg: $("filamentPrice").value,
      powerW: $("power").value,
      hours: $("hours").value,
      electricityPricePerKwh: $("elecPrice").value,
      failurePercent: $("failure").value || 0,
      laborHours: $("laborHours").value || 0,
      laborPricePerHour: $("laborPrice").value || 0,
      markupPercent: $("markup").value || 0,
    });
    out.innerHTML = '<div class="verdict">تكلفة الطباعة: <b>' + fmt(r.base) + "</b> جنيه، ومع مخصص الفشل <b>" + fmt(r.withFailure) + "</b> جنيه" +
      (r.markupPercent > 0 ? "، وسعر البيع المقترح <b>" + fmt(r.price) + "</b> جنيه." : ".") + "</div>" +
      '<table class="plan-table"><thead><tr><th>البند</th><th>القيمة (جنيه)</th></tr></thead><tbody>' +
      row("الخيط (" + r.weightG + " جرام)", r.filament) +
      row("الكهرباء", r.energy) +
      row("العمل اليدوي", r.labor) +
      row("التكلفة الأساسية", r.base) +
      row("مخصص الفشل (" + r.failurePercent + "%)", r.withFailure) +
      row("سعر البيع المقترح", r.price) +
      "</tbody></table>" +
      '<p class="hint">تقدير لمساعدة التسعير؛ زمن الطباعة الحقيقي واستهلاك الطابعة يختلفان بين الموديلات والإعدادات.</p>';
  } catch (err) {
    out.innerHTML = '<div class="verdict error">' + esc(err.message) + "</div>";
  }
}

$("calc").addEventListener("click", run);

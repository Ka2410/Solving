import { commuteCompare } from "./core.js";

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
    const modes = [];
    if ($("car-on").checked) {
      modes.push({
        name: "السيارة", kind: "car",
        kmPerDay: $("car-km").value, kmPerLiter: $("car-consumption").value,
        fuelPricePerLiter: $("car-fuel").value, parkingPerDay: $("car-parking").value || 0,
        wearPerKm: $("car-wear").value || 0,
      });
    }
    if ($("metro-on").checked) {
      modes.push({ name: "المواصلات", kind: "ticket", tripsPerDay: $("pub-trips").value, ticketPrice: $("pub-price").value });
    }
    if ($("flat-on").checked) {
      modes.push({ name: "توصيل/أخرى", kind: "flat", pricePerDay: $("flat-price").value });
    }
    const r = commuteCompare({ modes, daysPerMonth: $("days").value || 22 });
    const rows = r.rows.map((m) =>
      "<tr><td>" + esc(m.name) + "</td><td>" + fmt(m.costPerDay) + "</td><td>" + fmt(m.perMonth) + "</td><td>" + fmt(m.perYear) + "</td><td>" + esc(m.detail) + "</td></tr>"
    ).join("");
    out.innerHTML = '<div class="verdict">الأرخص يوميًا: <b>' + esc(r.cheapest.name) + "</b> بـ <b>" + fmt(r.cheapest.costPerDay) + "</b> جنيه (" + esc(r.cheapest.detail) + ").</div>" +
      '<table class="plan-table"><thead><tr><th>الوسيلة</th><th>يوميًا</th><th>شهريًا</th><th>سنويًا</th><th>التفصيل</th></tr></thead><tbody>' + rows + "</tbody></table>" +
      '<p class="hint">المقارنة مالية فقط: الوقت والراحة والأمان عوامل لا تحسبها الآلة — وزنها بنفسك.</p>';
  } catch (err) {
    out.innerHTML = '<div class="verdict error">' + esc(err.message) + "</div>";
  }
}

$("calc").addEventListener("click", run);

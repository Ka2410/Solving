import { describe } from "./core.js";

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function row(label, value) {
  return "<tr><td>" + esc(label) + "</td><td><b>" + esc(value) + "</b></td></tr>";
}

function run() {
  const out = $("out");
  out.hidden = false;
  try {
    const r = describe($("input").value);
    out.innerHTML =
      '<div class="verdict">هذا الطابع: <b>' + esc(r.relative) + "</b> مقارنةً بالآن، ويقع يوم <b>" + esc(r.weekday) + "</b> في الأسبوع <b>" + r.week + "</b> بمعيار ISO.</div>" +
      '<table class="plan-table"><thead><tr><th>الصيغة</th><th>القيمة</th></tr></thead><tbody>' +
      row("Unix (ثوانٍ)", String(r.epochSec)) +
      row("Unix (ملي ثانية)", String(r.epochMs)) +
      row("ISO 8601 (UTC)", r.isoUtc) +
      row("اليوم", r.weekday) +
      row("أسبوع ISO", String(r.week)) +
      "</tbody></table>" +
      '<p class="hint">التواريخ الناقصة تُفسر بتوقيت UTC وليس توقيتك المحلي، لتكون النتيجة واحدة في كل مكان.</p>';
  } catch (err) {
    out.innerHTML = '<div class="verdict error">' + esc(err.message) + "</div>";
  }
}

$("convert-btn").addEventListener("click", run);

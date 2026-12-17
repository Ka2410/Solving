import { convert, decompose } from "./core.js";

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function fmt(x) {
  return Number(x).toLocaleString("ar-EG", { maximumFractionDigits: 4 });
}

const NAMES = { feddan: "فدان", qirat: "قيراط", sahm: "سهم", m2: "متر مربع", dunam: "دونم", hectare: "هكتار", acre: "أكر", km2: "كيلومتر مربع" };

function run() {
  const out = $("out");
  out.hidden = false;
  try {
    const value = $("value").value;
    const from = $("from").value;
    const rows = Object.keys(NAMES).map((u) =>
      "<tr><td>" + esc(NAMES[u]) + "</td><td><b>" + fmt(convert(value, from, u)) + "</b></td></tr>"
    ).join("");
    const totalM2 = convert(value, from, "m2");
    const d = decompose(totalM2);
    out.innerHTML = '<div class="verdict">' + esc(fmt(value)) + " " + esc($("from").selectedOptions[0].textContent) +
      " = <b>" + d.feddan + "</b> فدان و<b>" + d.qirat + "</b> قيراط و<b>" + d.sahm + "</b> سهم.</div>" +
      '<table class="plan-table"><thead><tr><th>الوحدة</th><th>القيمة</th></tr></thead><tbody>' + rows + "</tbody></table>";
  } catch (err) {
    out.innerHTML = '<div class="verdict error">' + esc(err.message) + "</div>";
  }
}

$("convert-btn").addEventListener("click", run);

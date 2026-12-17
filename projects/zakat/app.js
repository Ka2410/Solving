import { zakat } from "./core.js";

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
    const r = zakat({
      cash: $("cash").value,
      goldGrams: $("goldGrams").value,
      goldPrice: $("goldPrice").value,
      silverGrams: $("silverGrams").value,
      silverPrice: $("silverPrice").value,
      goods: $("goods").value,
      owedToYou: $("owedToYou").value,
      owedByYou: $("owedByYou").value,
      standard: $("standard").value,
    });
    const stdName = r.standard === "gold" ? "الذهب" : "الفضة";
    const verdict = r.eligible
      ? "بلغت مزكاتك <b>" + fmt(r.zakatable) + "</b> جنيه، والنصاب بمعيار " + stdName + " هو <b>" + fmt(r.nisab) + "</b> جنيه. الزكاة الواجبة: <b>" + fmt(r.amount) + "</b> جنيه."
      : "مزكاتك (<b>" + fmt(r.zakatable) + "</b> جنيه) لم تبلغ النصاب (<b>" + fmt(r.nisab) + "</b> جنيه بمعيار " + stdName + ")، فلا زكاة حتى يبلغ المال النصاب ويحول عليه الحول الهجري.";
    out.innerHTML = '<div class="verdict">' + verdict + "</div>" +
      '<table class="plan-table"><thead><tr><th>البند</th><th>القيمة (جنيه)</th></tr></thead><tbody>' +
      row("النقود", r.breakdown.cash) +
      row("قيمة الذهب", r.breakdown.goldValue) +
      row("قيمة الفضة", r.breakdown.silverValue) +
      row("عروض التجارة", r.breakdown.goods) +
      row("ديون لك (المتوقع تحصيلها)", r.breakdown.owedToYou) +
      row("ديون عليك (تُخصم)", r.breakdown.deductions) +
      row("النصاب المعتمد", r.nisab) +
      "</tbody></table>" +
      '<p class="hint">تأكد أن المال حوّل عليه حول هجري كامل قبل الإخراج.</p>';
  } catch (err) {
    out.innerHTML = '<div class="verdict error">' + esc(err.message) + "</div>";
  }
}

$("calc").addEventListener("click", run);

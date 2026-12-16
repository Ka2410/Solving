import { compare } from "./core.js";

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function fmt(n) {
  return Number(n).toLocaleString("ar-EG", { maximumFractionDigits: 2 });
}

function certFields(prefix, label) {
  return `
  <fieldset class="cert">
    <legend>${label}</legend>
    <label>المبلغ (جنيه) <input id="${prefix}-principal" type="number" min="1000" step="1000" value="100000"></label>
    <label>المعدل السنوي الأول (%) <input id="${prefix}-rate1" type="number" min="0" max="40" step="0.25" value="22"></label>
    <label>المعدل السنوي الثاني (اختياري، للتدرج) <input id="${prefix}-rate2" type="number" min="0" max="40" step="0.25" placeholder="—"></label>
    <label>المعدل السنوي الثالث (اختياري) <input id="${prefix}-rate3" type="number" min="0" max="40" step="0.25" placeholder="—"></label>
    <label>المدة (سنوات) <input id="${prefix}-years" type="number" min="1" max="10" value="3"></label>
    <label>صرف العائد
      <select id="${prefix}-payout">
        <option value="monthly">شهريًا</option>
        <option value="maturity">عند الاستحقاق</option>
      </select>
    </label>
  </fieldset>`;
}

function readCert(prefix) {
  const rates = [$(`${prefix}-rate1`).value, $(`${prefix}-rate2`).value, $(`${prefix}-rate3`).value]
    .filter((v) => String(v).trim() !== "");
  return {
    principal: $(`${prefix}-principal`).value,
    rates,
    years: $(`${prefix}-years`).value,
    payout: $(`${prefix}-payout`).value,
    taxRate: Number($("tax").value || 0) / 100,
  };
}

function renderRow(r, best) {
  const winner = r.gapVsBest === 0 ? '<span class="chip clean">الأفضل صافيًا</span>' : "";
  return `<tr>
    <td>${r.rates.map((x) => x + "%").join(" ← ")}<br><small>${r.payout === "monthly" ? "دفع شهري" : "عند الاستحقاق"}</small> ${winner}</td>
    <td>${fmt(r.grossInterest)}</td>
    <td>${fmt(r.taxAmount)}</td>
    <td class="net">${fmt(r.netInterest)}</td>
    <td>${fmt(r.totalAtMaturity)}</td>
    <td>${r.payout === "monthly" ? fmt(r.monthlyNet) : "—"}</td>
    <td>${r.netApyPct}%</td>
  </tr>`;
}

function run() {
  const out = $("out");
  out.hidden = false;
  try {
    const { ranked } = compare([readCert("a"), readCert("b")]);
    const best = ranked[0];
    const rows = ranked.map((r) => renderRow(r, best)).join("");
    out.innerHTML = `
      <table>
        <thead><tr><th>الشهادة</th><th>عائد قبل الضريبة</th><th>الضريبة</th><th>العائد الصافي</th><th>الإجمالي عند الاستحقاق</th><th>القسط الشهري الصافي</th><th>عائد سنوي صافٍ</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p class="sub">الفرق بين الأفضل وغيره: <strong>${fmt(ranked[ranked.length - 1].gapVsBest)}</strong> جنيه على مدة الشهادة.</p>
      <p class="hint">تنبيه: حساب بفائدة بسيطة معلنة (العائد الشهري لا يُعاد استثماره)، والضريبة نسبة يدخّلها المستخدم. ليست استشارة مالية — راجع شروط بنكك الحالية قبل القرار.</p>`;
  } catch (e) {
    out.innerHTML = `<p class="error" role="alert">${esc(e.message)}</p>`;
  }
}

document.getElementById("cert-a").innerHTML = certFields("a", "الشهادة الأولى");
document.getElementById("cert-b").innerHTML = certFields("b", "الشهادة الثانية");
document.getElementById("compare").addEventListener("click", run);

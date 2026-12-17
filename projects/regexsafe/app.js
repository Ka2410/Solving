import { findMatches, patternRisk, SAMPLES } from "./core.js";

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

const RISK_LABEL = { low: "آمن إرشاديًا", medium: "تنبيه", high: "عالي الخطورة" };

function run() {
  const out = $("out");
  out.hidden = false;
  try {
    const risk = patternRisk($("pattern").value);
    const r = findMatches($("pattern").value, $("flags").value, $("text").value);
    const rows = r.matches.map((m, i) =>
      "<tr><td>" + (i + 1) + "</td><td><code>" + esc(m.value) + "</code></td><td>" + m.index + "</td><td>" +
      (m.groups.some((g) => g !== null) ? esc(m.groups.map((g) => (g === null ? "—" : g)).join(" | ")) : "—") + "</td></tr>"
    ).join("");
    const riskBox = r.risk.reasons.length
      ? '<div class="risk warn"><b>' + RISK_LABEL[r.risk.level] + ":</b> " + esc(r.risk.reasons.join(" ")) + "</div>"
      : '<div class="risk ok"><b>' + RISK_LABEL[r.risk.level] + "</b> — لم يُرصد مؤشر تراجع كارثي بالفحص الإرشادي.</div>";
    out.innerHTML = riskBox +
      '<div class="verdict">عدد المطابقات: <b>' + r.matches.length + "</b>" + (r.truncated ? " (توقف عند الحد الأقصى)" : "") + ".</div>" +
      (r.matches.length
        ? '<table class="plan-table"><thead><tr><th>#</th><th>المطابقة</th><th>الموضع</th><th>المجموعات</th></tr></thead><tbody>' + rows + "</tbody></table>"
        : '<p class="hint">لا مطابقات في النص المُدخل.</p>');
  } catch (err) {
    out.innerHTML = '<div class="verdict error">' + esc(err.message) + "</div>";
  }
}

function loadSample(i) {
  const s = SAMPLES[i];
  $("pattern").value = s.pattern;
  $("flags").value = s.flags;
  $("text").value = s.sample;
  run();
}

SAMPLES.forEach((s, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn ghost chip";
  b.textContent = s.name;
  b.addEventListener("click", () => loadSample(i));
  $("samples").appendChild(b);
});

$("run").addEventListener("click", run);

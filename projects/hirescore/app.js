import { createScorecard, scoreInterview, aggregate, BAND_LABELS } from "./core.js";

const compsBox = document.getElementById("comps");
const setupError = document.getElementById("setupError");
const scoreError = document.getElementById("scoreError");
const scorePanel = document.getElementById("scorePanel");
const resultPanel = document.getElementById("resultPanel");
const scoreRows = document.getElementById("scoreRows");
const resultBox = document.getElementById("result");

let card = null;
let scorings = [];

function compRow() {
  const div = document.createElement("div");
  div.className = "comp";
  div.innerHTML = `
    <label>اسم الكفاءة <input class="c-name" type="text" maxlength="60" placeholder="مثال: حل المشكلات"></label>
    <label>الوزن <input class="c-weight" type="number" min="1" max="100" step="1" placeholder="3"></label>
    <button class="del" type="button" aria-label="حذف الكفاءة">حذف</button>`;
  return div;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = String(text ?? "");
  return div.innerHTML;
}

function buildScoreRows() {
  scoreRows.innerHTML = "";
  for (const c of card.competencies) {
    const row = document.createElement("div");
    row.className = "scorerow";
    row.innerHTML = `
      <label>${escapeHtml(c.name)} <small>(وزن ${Math.round(c.share * 100)}%)</small>
        <select class="score-value" data-comp="${escapeHtml(c.name)}">
          <option value="">—</option>
          <option value="1">1 — لا يظهر الدليل</option>
          <option value="2">2 — دليل ضعيف</option>
          <option value="3">3 — دليل مقبول</option>
          <option value="4">4 — دليل قوي</option>
          <option value="5">5 — دليل ممتاز</option>
        </select>
      </label>
      <span class="hint">سجّل على العوامل السلوكية، لا الانطباع العام.</span>`;
    scoreRows.appendChild(row);
  }
}

function renderResult() {
  resultPanel.hidden = scorings.length === 0;
  if (!scorings.length) { resultBox.innerHTML = ""; return; }
  try {
    const agg = aggregate(scorings);
    resultBox.innerHTML = `
      <table class="result-table">
        <thead><tr><th>الكفاءة</th><th>متوسط</th><th>المدى</th><th>درجات</th></tr></thead>
        <tbody>${agg.rows.map(r => `<tr><td>${escapeHtml(r.name)}</td><td>${r.mean}</td><td>${r.spread}</td><td>${r.values.join("، ")}</td></tr>`).join("")}</tbody>
      </table>
      <p class="verdict" data-band="${agg.band}">الدرجة الموزونة: ${agg.total}/5 — ${escapeHtml(BAND_LABELS[agg.band])}</p>
      <div class="interviewers">${agg.interviewers.map(i => `<span>${escapeHtml(i)}</span>`).join("")}</div>
      ${agg.flags.map(f => `<p class="flag-item">⚑ ${escapeHtml(f)}</p>`).join("")}
      <p class="hint">الدرجات مبدئية ومجمعة آليًا؛ القرار مسؤولية الفريق بعد مناقشة الأدلة.</p>`;
    return agg;
  } catch (err) {
    resultBox.innerHTML = '<p class="error">' + escapeHtml(err && err.message) + "</p>";
  }
}

document.getElementById("addComp").addEventListener("click", () => compsBox.appendChild(compRow()));
compsBox.addEventListener("click", (e) => {
  if (e.target.closest(".del")) e.target.closest(".comp").remove();
  if (!compsBox.children.length) compsBox.appendChild(compRow());
});

document.getElementById("lockBtn").addEventListener("click", () => {
  setupError.hidden = true;
  try {
    card = createScorecard({
      role: document.getElementById("roleName").value,
      competencies: Array.from(compsBox.querySelectorAll(".comp")).map(row => ({
        name: row.querySelector(".c-name").value,
        weight: row.querySelector(".c-weight").value,
      })),
    });
    scorePanel.hidden = false;
    buildScoreRows();
  } catch (err) {
    setupError.textContent = err && err.message ? err.message : "إدخال غير صالح.";
    setupError.hidden = false;
  }
});

document.getElementById("submitScore").addEventListener("click", () => {
  scoreError.hidden = true;
  if (!card) return;
  try {
    const scores = {};
    for (const select of scoreRows.querySelectorAll(".score-value")) {
      scores[select.dataset.comp] = select.value;
    }
    const s = scoreInterview({
      card,
      interviewer: document.getElementById("interviewer").value,
      scores,
    });
    scorings.push(s);
    document.getElementById("interviewer").value = "";
    for (const sel of scoreRows.querySelectorAll(".score-value")) sel.value = "";
    document.getElementById("notes").value = "";
    renderResult();
  } catch (err) {
    scoreError.textContent = err && err.message ? err.message : "إدخال غير صالح.";
    scoreError.hidden = false;
  }
});

document.getElementById("printBtn").addEventListener("click", () => window.print());
document.getElementById("exportBtn").addEventListener("click", () => {
  if (!card || !scorings.length) return;
  const blob = new Blob([JSON.stringify({ card, scorings }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "hirescore-session.json";
  a.click();
  URL.revokeObjectURL(a.href);
});

compsBox.appendChild(compRow());
compsBox.appendChild(compRow());

import { RED_FLAGS, WALK_CHECKLIST, assessRedFlags, compareUnits, LEVEL_NOTES } from "./core.js";

const flagsBox = document.getElementById("flags");
const flagsResult = document.getElementById("flagsResult");
const walkBox = document.getElementById("walk");
const compareBox = document.getElementById("compare");
const unitForm = document.getElementById("unitForm");
const unitError = document.getElementById("unitError");

let units = [];

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = String(text ?? "");
  return div.innerHTML;
}

function renderFlags() {
  const answers = {};
  for (const flag of RED_FLAGS) {
    answers[flag.id] = document.getElementById("flag-" + flag.id).checked;
  }
  const r = assessRedFlags(answers);
  flagsResult.innerHTML = `
    <div class="assess" data-level="${r.level}">
      <b>مؤشرات مُعلَّمة: ${r.score} من ${r.maxScore} — ${r.level === "low" ? "منخفضة" : r.level === "medium" ? "متوسطة" : "مرتفعة"}</b>
      <p>${escapeHtml(LEVEL_NOTES[r.level])}</p>
      ${r.triggered.map(t => `<p class="hint">• ${escapeHtml(t.advice)}</p>`).join("")}
    </div>`;
}

function renderCompare() {
  if (!units.length) {
    compareBox.innerHTML = '<p class="empty">أضف الشقق التي عاينتها لتظهر المقارنة المرجحة.</p>';
    return;
  }
  try {
    const r = compareUnits(units);
    compareBox.innerHTML = `
      <table class="compare-table">
        <thead><tr><th>الوحدة</th><th>الإيجار</th><th>التأمين (أشهر)</th><th>الوصول</th><th>الحالة</th><th>مجموع/100</th></tr></thead>
        <tbody>${r.rows.map((row, i) => `<tr class="${i === 0 ? "top" : ""}"><td>${escapeHtml(row.name)}</td><td>${row.rent}</td><td>${row.deposit} (${row.depositMonths})</td><td>${row.commute} د</td><td>${row.condition}/5</td><td>${row.total}</td></tr>`).join("")}</tbody>
      </table>
      <p class="hint">المعادلة: الإيجار 40% + زمن الوصول 30% + الحالة 30%، مقارنة بأفضل قيمة في كل عمود. المقارنة مساعد ترتيب وليست قرارًا.</p>`;
  } catch (err) {
    compareBox.innerHTML = '<p class="error">' + escapeHtml(err && err.message) + "</p>";
  }
}

function init() {
  flagsBox.innerHTML = RED_FLAGS.map(f =>
    `<label class="flagrow"><input type="checkbox" id="flag-${f.id}"><span><span>${escapeHtml(f.label)}</span><br><span class="meta">${escapeHtml(f.category)} — وزن ${f.weight}</span></span></label>`
  ).join("");
  walkBox.innerHTML = WALK_CHECKLIST.map(w =>
    `<label class="walkrow"><input type="checkbox" id="walk-${w.id}"><span>${escapeHtml(w.label)}<br><span class="meta">${escapeHtml(w.group)}</span></span></label>`
  ).join("");
}

flagsBox.addEventListener("change", renderFlags);
unitForm.addEventListener("submit", (e) => {
  e.preventDefault();
  unitError.hidden = true;
  const unit = {
    name: document.getElementById("unitName").value,
    rent: document.getElementById("unitRent").value,
    deposit: document.getElementById("unitDeposit").value,
    commute: document.getElementById("unitCommute").value,
    condition: document.getElementById("unitCondition").value,
  };
  try {
    compareUnits([...units, unit]);
    units.push(unit);
    unitForm.reset();
    renderCompare();
  } catch (err) {
    unitError.textContent = err && err.message ? err.message : "إدخال غير صالح.";
    unitError.hidden = false;
  }
});
document.getElementById("printWalk").addEventListener("click", () => window.print());

init();
renderFlags();
renderCompare();

import { buildPlan } from "./core.js";

const subjectsBox = document.getElementById("subjects");
const planError = document.getElementById("planError");
const planBox = document.getElementById("plan");
const warningsBox = document.getElementById("warnings");
const buildBtn = document.getElementById("buildBtn");

let lastPlan = null;

function subjectRow() {
  const div = document.createElement("div");
  div.className = "subject";
  div.innerHTML = `
    <label>اسم المادة <input class="s-name" type="text" maxlength="60" placeholder="مثال: رياضيات"></label>
    <label>عدد الدروس <input class="s-units" type="number" min="1" max="500" step="1" placeholder="5"></label>
    <span></span>
    <button class="del" type="button" aria-label="حذف المادة">حذف</button>`;
  return div;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = String(text ?? "");
  return div.innerHTML;
}

function isoToday(offset = 0) {
  return new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
}

function readSubjects() {
  return Array.from(subjectsBox.querySelectorAll(".subject")).map(row => ({
    name: row.querySelector(".s-name").value,
    units: row.querySelector(".s-units").value,
  }));
}

function renderPlan(plan) {
  if (!plan.days.length) {
    planBox.innerHTML = '<p class="empty">لا توجد أيام بين تاريخي البداية والامتحان.</p>';
    return;
  }
  const weekdayNames = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  planBox.innerHTML = plan.days.map(day => {
    const date = new Date(day.date + "T00:00:00Z");
    const chips = day.items.map(item =>
      `<span class="${item.type}">${escapeHtml(item.subject)} — درس ${item.unit}${item.type === "review" ? " (مراجعة)" : ""}</span>`
    ).join("");
    return `<div class="day ${day.overloaded ? "over" : ""}">
      <h3>${weekdayNames[date.getUTCDay()]} <small>${day.date}</small>${day.overloaded ? " — يوم محمّل" : ""}</h3>
      <div class="items">${chips || '<span class="hint">راحة</span>'}</div>
    </div>`;
  }).join("");
  warningsBox.innerHTML = plan.warnings.map(w => `<p class="warn-item">⚠ ${escapeHtml(w)}</p>`).join("");
}

function build() {
  planError.hidden = true;
  try {
    lastPlan = buildPlan({
      startDate: document.getElementById("startDate").value,
      examDate: document.getElementById("examDate").value,
      subjects: readSubjects(),
      dailyMinutes: document.getElementById("dailyMinutes").value,
      sessionMinutes: document.getElementById("sessionMinutes").value,
    });
    renderPlan(lastPlan);
    if (!lastPlan.warnings.length) warningsBox.innerHTML = "";
  } catch (err) {
    planError.textContent = err && err.message ? err.message : "إدخال غير صالح.";
    planError.hidden = false;
    planBox.innerHTML = "";
    warningsBox.innerHTML = "";
  }
}

document.getElementById("addSubject").addEventListener("click", () => subjectsBox.appendChild(subjectRow()));
subjectsBox.addEventListener("click", (e) => {
  if (e.target.closest(".del")) e.target.closest(".subject").remove();
  if (!subjectsBox.children.length) subjectsBox.appendChild(subjectRow());
});
buildBtn.addEventListener("click", build);

document.getElementById("printBtn").addEventListener("click", () => window.print());
document.getElementById("exportBtn").addEventListener("click", () => {
  if (!lastPlan) return;
  const blob = new Blob([JSON.stringify(lastPlan, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "revision-plan.json";
  a.click();
  URL.revokeObjectURL(a.href);
});

subjectsBox.appendChild(subjectRow());
document.getElementById("startDate").value = isoToday();
document.getElementById("examDate").value = isoToday(14);

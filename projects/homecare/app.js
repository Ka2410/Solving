import { TASKS, buildSchedule } from "./core.js";

const tasksBox = document.getElementById("tasks");
const planError = document.getElementById("planError");
const planBox = document.getElementById("plan");
const summaryBox = document.getElementById("summary");

let lastSchedule = null;

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = String(text ?? "");
  return div.innerHTML;
}

function init() {
  tasksBox.innerHTML = TASKS.map(t =>
    `<div class="task">
      <b>${escapeHtml(t.name)}</b>
      <div class="meta">كل ${t.months} شهرًا (حسب مناخك)</div>
      <label>آخر مرة <input type="date" id="task-${t.id}"></label>
    </div>`
  ).join("");
}

function build() {
  planError.hidden = true;
  const lastDone = {};
  for (const t of TASKS) {
    const value = document.getElementById("task-" + t.id).value;
    if (value) lastDone[t.id] = value;
  }
  try {
    lastSchedule = buildSchedule({
      climate: document.getElementById("climate").value,
      asOf: document.getElementById("asOf").value,
      lastDone,
    });
    render(lastSchedule);
  } catch (err) {
    planError.textContent = err && err.message ? err.message : "إدخال غير صالح.";
    planError.hidden = false;
    planBox.innerHTML = "";
    summaryBox.innerHTML = "";
  }
}

function render(schedule) {
  const labels = { overdue: "متأخر", soon: "قريب (30 يومًا)", ok: "سليم", unknown: "غير مسجل" };
  summaryBox.innerHTML =
    `<div class="sum">
      <div><b>${schedule.summary.overdue}</b>متأخر</div>
      <div><b>${schedule.summary.soon}</b>قريب</div>
      <div><b>${schedule.summary.ok}</b>سليم</div>
      <div><b>${schedule.summary.unknown}</b>غير مسجل</div>
    </div>
    <p class="hint">سجّل تواريخ آخر صيانة لتقليل «غير مسجل» — المهام غير المسجلة تُعامل كأولوية مراجعة.</p>`;
  planBox.innerHTML = schedule.rows.map(r =>
    `<div class="plan-row" data-status="${r.status}">
      <div><b>${escapeHtml(r.name)}</b><br><span class="hint">${escapeHtml(r.note)} — كل ${r.interval} شهرًا</span></div>
      <div>${r.last ? "آخر مرة: " + r.last : "لا يوجد سجل"}</div>
      <span class="status" data-status="${r.status}">${labels[r.status]}${r.nextDue ? " — " + r.nextDue : ""}</span>
    </div>`
  ).join("");
}

document.getElementById("buildBtn").addEventListener("click", build);
document.getElementById("printBtn").addEventListener("click", () => window.print());
document.getElementById("exportBtn").addEventListener("click", () => {
  if (!lastSchedule) return;
  const blob = new Blob([JSON.stringify(lastSchedule, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "homecare-schedule.json";
  a.click();
  URL.revokeObjectURL(a.href);
});

document.getElementById("asOf").value = new Date().toISOString().slice(0, 10);
init();

import { addMedication, buildDayPlan, nextDose, adherence, isMedActive, timesFromInterval } from "./core.js";

const KEY = "dawaai.v1";
const $ = (id) => document.getElementById(id);

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : { meds: [], log: {} };
    if (!Array.isArray(v.meds) || typeof v.log !== "object") throw new Error("bad shape");
    return v;
  } catch {
    return { meds: [], log: {} };
  }
}
function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch { /* التخزين غير متاح؛ تعمل الأداة للجلسة الحالية فقط */ }
}
function todayISO() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function logKey(date, medId, time) { return date + "|" + medId + "|" + time; }

function statusOf(state, date, medId, time) {
  return state.log[logKey(date, medId, time)] || null;
}

let state = load();

function renderNext() {
  const date = todayISO();
  const plan = buildDayPlan(state.meds, date);
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const upcoming = plan.filter(p => {
    const [h, m] = p.time.split(":").map(Number);
    return h * 60 + m > nowMin && statusOf(state, date, p.medId, p.time) === null;
  });
  const el = $("next-dose");
  if (plan.length === 0) { el.textContent = "لا جرعات لليوم."; return; }
  if (upcoming.length > 0) {
    const [h, m] = upcoming[0].time.split(":").map(Number);
    const inMin = h * 60 + m - nowMin;
    el.textContent = upcoming[0].name + " — " + upcoming[0].time + " (بعد " + fmtDur(inMin) + ")";
  } else {
    el.textContent = "انتهت جرعات اليوم المتبقية أو علّمت عليها جميعًا.";
  }
}
function fmtDur(mins) {
  if (mins <= 0) return "أقل من دقيقة";
  const h = Math.floor(mins / 60), m = mins % 60;
  if (h === 0) return m + " دقيقة";
  if (m === 0) return h + " ساعة";
  return h + " ساعة و" + m + " دقيقة";
}

function renderToday() {
  const date = todayISO();
  $("today-date").textContent = "التاريخ: " + date;
  const plan = buildDayPlan(state.meds, date);
  const list = $("today-list");
  list.innerHTML = "";
  $("empty-today").hidden = plan.length > 0;
  for (const item of plan) {
    const st = statusOf(state, date, item.medId, item.time);
    const li = document.createElement("li");
    li.className = st === "taken" ? "status-taken" : st === "skipped" ? "status-skipped" : "";
    const t = document.createElement("span");
    t.className = "time"; t.textContent = item.time;
    const n = document.createElement("span");
    n.className = "name"; n.textContent = item.name;
    li.append(t, n);
    if (st) {
      const b = document.createElement("span");
      b.className = "badge" + (st === "skipped" ? " skip" : "");
      b.textContent = st === "taken" ? "تناولتها" : "تخطيتها";
      li.appendChild(b);
    } else {
      const bt = document.createElement("button");
      bt.type = "button"; bt.className = "mini"; bt.textContent = "تناولتها";
      bt.addEventListener("click", () => setStatus(date, item, "taken"));
      const bs = document.createElement("button");
      bs.type = "button"; bs.className = "mini ghost"; bs.textContent = "تخطيتها";
      bs.addEventListener("click", () => setStatus(date, item, "skipped"));
      li.append(bt, bs);
    }
    list.appendChild(li);
  }
}
function setStatus(date, item, status) {
  state.log[logKey(date, item.medId, item.time)] = status;
  save(state);
  renderAll();
}

function renderAdherence() {
  const dates = [];
  const d = new Date();
  for (let i = 0; i < 7; i++) {
    const x = new Date(d); x.setDate(d.getDate() - i);
    dates.push(x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"));
  }
  const statuses = [];
  for (const date of dates) {
    const plan = buildDayPlan(state.meds, date);
    for (const p of plan) statuses.push(statusOf(state, date, p.medId, p.time));
  }
  const pct = adherence(statuses);
  $("adherence").textContent = pct === null ? "لا بيانات كافية بعد." : pct + "% من الجرعات المسجلة تناولتها.";
}

function renderMeds() {
  const list = $("meds-list");
  list.innerHTML = "";
  $("empty-meds").hidden = state.meds.length > 0;
  for (const med of state.meds) {
    const li = document.createElement("li");
    const n = document.createElement("span");
    n.className = "name"; n.textContent = med.name + (med.purpose ? " — " + med.purpose : "");
    const d = document.createElement("span");
    d.className = "meta"; d.textContent = med.times.join("، ") + " · " + med.days + " يوم من " + med.startDate;
    const del = document.createElement("button");
    del.type = "button"; del.className = "mini danger"; del.textContent = "حذف";
    del.addEventListener("click", () => {
      state.meds = state.meds.filter(m => m.id !== med.id);
      save(state); renderAll();
    });
    li.append(n, d, del);
    list.appendChild(li);
  }
}

function renderAll() { renderNext(); renderToday(); renderAdherence(); renderMeds(); }

$("add-form").addEventListener("submit", (e) => {
  e.preventDefault();
  try {
    state.meds = addMedication(state.meds, {
      name: $("f-name").value,
      times: $("f-times").value,
      days: Number($("f-days").value),
      startDate: $("f-start").value,
      purpose: $("f-purpose").value,
    });
    save(state);
    $("f-name").value = ""; $("f-purpose").value = "";
    renderAll();
  } catch (err) { alert(err.message); }
});
$("btn-interval").addEventListener("click", () => {
  const box = $("interval-box");
  box.hidden = !box.hidden;
});
$("btn-gen").addEventListener("click", () => {
  try {
    const times = timesFromInterval($("f-start-t").value, Number($("f-int").value), Number($("f-count").value));
    $("f-times").value = times.join(", ");
  } catch (err) { alert(err.message); }
});
$("btn-export").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "dawaai-backup-" + todayISO() + ".json";
  a.click();
  URL.revokeObjectURL(a.href);
});
$("btn-clear").addEventListener("click", () => {
  if (confirm("سيتم حذف كل الأدوية والسجلات من هذا المتصفح. هل أنت متأكد؟")) {
    state = { meds: [], log: {} };
    save(state);
    renderAll();
  }
});

$("f-start").value = todayISO();
renderAll();

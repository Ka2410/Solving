import { DRINKS, validateEntry, totalMg, remainingCap, residualAtBedtime, capStatus, DAILY_CAP_MG } from "./core.js";

const KEY = "kafein.v1";
const $ = (id) => document.getElementById(id);

function todayISO() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : { day: "", entries: [], bedtime: "23:00" };
    if (!Array.isArray(v.entries)) throw new Error("bad");
    return v;
  } catch {
    return { day: "", entries: [], bedtime: "23:00" };
  }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* بلا تخزين */ }
}

let state = load();
if (state.day !== todayISO()) { state = { day: todayISO(), entries: [], bedtime: state.bedtime || "23:00" }; save(); }

function timeStr(mins) {
  return String(Math.floor(mins / 60)).padStart(2, "0") + ":" + String(mins % 60).padStart(2, "0");
}

function render() {
  const total = totalMg(state.entries);
  const pct = Math.min(100, Math.round((total / DAILY_CAP_MG) * 100));
  const fill = $("meter-fill");
  fill.style.width = pct + "%";
  fill.classList.toggle("over", total > DAILY_CAP_MG);
  const st = capStatus(total);
  $("total-line").textContent = total + " ملغ من " + DAILY_CAP_MG + " ملغ";
  const statusEl = $("status-line");
  statusEl.textContent = st.text + (total > 0 ? " — المتبقي المسموح مرجعيًا: " + remainingCap(total) + " ملغ" : "");
  statusEl.className = "status" + (st.level === "over" ? " over-text" : "");

  const bed = state.bedtime;
  $("f-bed").value = bed;
  let residualText = "—";
  if (state.entries.length > 0) {
    try {
      const r = residualAtBedtime(state.entries, bed);
      residualText = "نحو " + r + " ملغ كافيين تتبقى في جسمك عند " + bed;
    } catch { /* لا شيء */ }
  }
  $("residual-line").textContent = residualText;

  const list = $("list");
  list.innerHTML = "";
  $("empty").hidden = state.entries.length > 0;
  for (const [i, e] of state.entries.entries()) {
    const li = document.createElement("li");
    const t = document.createElement("span");
    t.className = "time"; t.textContent = timeStr(e.time);
    const n = document.createElement("span");
    n.className = "name"; n.textContent = e.name + (e.count > 1 ? " ×" + e.count : "");
    const mg = document.createElement("span");
    mg.className = "mg"; mg.textContent = (e.count * e.mgEach) + " ملغ";
    const del = document.createElement("button");
    del.type = "button"; del.className = "mini ghost"; del.textContent = "حذف";
    del.addEventListener("click", () => { state.entries.splice(i, 1); save(); render(); });
    li.append(t, n, mg, del);
    list.appendChild(li);
  }
}

const sel = $("f-drink");
for (const d of DRINKS) {
  const opt = document.createElement("option");
  opt.value = d.id;
  opt.textContent = d.name + " — " + d.mg + " ملغ";
  sel.appendChild(opt);
}

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  try {
    const entry = validateEntry({
      drinkId: sel.value,
      count: Number($("f-count").value),
      time: $("f-time").value,
      mgOverride: $("f-mg").value,
    });
    state.entries.push(entry);
    state.entries.sort((a, b) => a.time - b.time);
    save();
    $("f-mg").value = "";
    render();
  } catch (err) { alert(err.message); }
});

$("bed-form").addEventListener("submit", (e) => {
  e.preventDefault();
  state.bedtime = $("f-bed").value;
  save();
  render();
});

$("btn-clear").addEventListener("click", () => {
  if (confirm("مسح كل مشروبات اليوم؟")) {
    state.entries = [];
    save();
    render();
  }
});

$("f-time").value = String(new Date().getHours()).padStart(2, "0") + ":" + String(new Date().getMinutes()).padStart(2, "0");
render();

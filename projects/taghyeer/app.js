import { ITEMS, addEntry, replacementPlan } from "./core.js";

const KEY = "taghyeer.v1";
const $ = (id) => document.getElementById(id);

function todayISO() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(v)) throw new Error("bad");
    return v;
  } catch { return []; }
}
function save(entries) {
  try { localStorage.setItem(KEY, JSON.stringify(entries)); } catch { /* بلا تخزين */ }
}

let entries = load();

const STATUS_TEXT = { late: "متأخر — بدّله الآن", soon: "قريب (خلال 3 أيام)", ok: "سليم" };
const STATUS_CLASS = { late: "b-late", soon: "", ok: "b-ok" };

const sel = $("f-type");
for (const t of ITEMS) {
  const opt = document.createElement("option");
  opt.value = t.id;
  opt.textContent = t.name + " (كل " + (t.days >= 30 ? Math.round(t.days / 30) + " شهر" : t.days + " يوم") + ")";
  sel.appendChild(opt);
}
function showNote() {
  const t = ITEMS.find(x => x.id === sel.value);
  $("type-note").textContent = t ? t.sourceNote : "";
}
sel.addEventListener("change", showNote);
showNote();

function render() {
  const plan = replacementPlan(entries, todayISO());
  const list = $("plan-list");
  list.innerHTML = "";
  $("plan-empty").hidden = plan.rows.length > 0;
  for (const row of plan.rows) {
    const li = document.createElement("li");
    li.className = row.status === "late" ? "st-late" : row.status === "soon" ? "st-soon" : "";
    const name = document.createElement("span");
    name.className = "name"; name.textContent = row.name;
    const meta = document.createElement("span");
    meta.className = "meta";
    meta.textContent = row.due + " · كل " + (row.days >= 30 ? Math.round(row.days / 30) + " شهر" : row.days + " يوم") + " من " + row.lastDone;
    const badge = document.createElement("span");
    badge.className = "badge " + STATUS_CLASS[row.status];
    badge.textContent = STATUS_TEXT[row.status];
    const done = document.createElement("button");
    done.type = "button"; done.className = "mini"; done.textContent = "تم اليوم";
    done.addEventListener("click", () => {
      entries = entries.map(e => e.id === row.id ? { ...e, lastDone: todayISO() } : e);
      save(entries);
      render();
    });
    const del = document.createElement("button");
    del.type = "button"; del.className = "mini ghost"; del.textContent = "حذف";
    del.addEventListener("click", () => {
      entries = entries.filter(e => e.id !== row.id);
      save(entries);
      render();
    });
    li.append(name, meta, badge, done, del);
    list.appendChild(li);
  }
}

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  try {
    entries = addEntry(entries, {
      typeId: sel.value,
      lastDone: $("f-last").value,
      customDays: $("f-custom").value,
    });
    save(entries);
    $("f-custom").value = "";
    render();
  } catch (err) { alert(err.message); }
});

$("f-last").value = todayISO();
render();

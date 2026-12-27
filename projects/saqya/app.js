import { PLANT_TYPES, addPlant, wateringPlan } from "./core.js";

const KEY = "saqya.v1";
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
function save(plants) {
  try { localStorage.setItem(KEY, JSON.stringify(plants)); } catch { /* بلا تخزين */ }
}

let plants = load();

const STATUS_TEXT = { late: "متأخرة — اسقِ الآن بعد فحص التربة", soon: "قريبة (خلال يومين)", ok: "سليمة" };
const STATUS_CLASS = { late: "b-late", soon: "", ok: "b-ok" };

const sel = $("f-type");
for (const t of PLANT_TYPES) {
  const opt = document.createElement("option");
  opt.value = t.id;
  opt.textContent = t.name + " (صيفًا كل " + t.summerDays + " يوم، شتاءً كل " + t.winterDays + ")";
  sel.appendChild(opt);
}

function render() {
  const seasonSel = $("f-season").value;
  const plan = wateringPlan(plants, todayISO(), seasonSel || undefined);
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
    meta.textContent = row.due + " · كل " + row.interval + " يوم (" + (plan.season === "summer" ? "صيف" : "شتاء") + ")";
    const badge = document.createElement("span");
    badge.className = "badge " + STATUS_CLASS[row.status];
    badge.textContent = STATUS_TEXT[row.status];
    const watered = document.createElement("button");
    watered.type = "button"; watered.className = "mini"; watered.textContent = "سقيتها اليوم";
    watered.addEventListener("click", () => {
      row.lastWatered = todayISO();
      plants = plants.map(p => p.id === row.id ? { ...p, lastWatered: todayISO() } : p);
      save(plants);
      render();
    });
    const del = document.createElement("button");
    del.type = "button"; del.className = "mini ghost"; del.textContent = "حذف";
    del.addEventListener("click", () => {
      plants = plants.filter(p => p.id !== row.id);
      save(plants);
      render();
    });
    li.append(name, meta, badge, watered, del);
    list.appendChild(li);
  }
}

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  try {
    plants = addPlant(plants, {
      name: $("f-name").value,
      typeId: $("f-type").value,
      lastWatered: $("f-last").value,
    });
    save(plants);
    $("f-name").value = "";
    render();
  } catch (err) { alert(err.message); }
});

$("f-season").addEventListener("change", render);

$("f-last").value = todayISO();
render();

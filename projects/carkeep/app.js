import { CATALOG, computeStatuses } from "./core.js";

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function load() {
  try { return JSON.parse(localStorage.getItem("carkeep-config") || "null"); } catch { return null; }
}
function save(cfg) {
  try { localStorage.setItem("carkeep-config", JSON.stringify(cfg)); } catch { /* تجاهل */ }
}

const STATUS = {
  ok: { label: "سليمة", cls: "" },
  "due-soon": { label: "قاربت", cls: "warn" },
  overdue: { label: "متأخرة", cls: "bad" },
};

let cfg = load() || {
  odometer: 53000,
  services: CATALOG.map((c) => ({ id: c.id, name: c.name, everyKm: c.everyKm, everyMonths: c.everyMonths, lastKm: "", lastDate: "" })),
};

function renderForm() {
  $("odometer").value = cfg.odometer;
  $("services").innerHTML = cfg.services.map((s, i) => `
    <div class="svc">
      <strong>${esc(s.name)}</strong>
      <div class="svc-grid">
        <label>آخر صيانة عند عدّاد <input type="number" min="0" data-i="${i}" data-f="lastKm" value="${s.lastKm ?? ""}" placeholder="مثال: 45000"></label>
        <label>تاريخ آخر صيانة <input type="date" data-i="${i}" data-f="lastDate" value="${s.lastDate ?? ""}"></label>
        <label>فترة بالكيلومتر <input type="number" min="0" max="200000" step="500" data-i="${i}" data-f="everyKm" value="${s.everyKm}"></label>
        <label>فترة بالأشهر <input type="number" min="0" max="120" data-i="${i}" data-f="everyMonths" value="${s.everyMonths}"></label>
      </div>
    </div>`).join("");
  document.querySelectorAll("[data-f]").forEach((inp) => {
    inp.addEventListener("change", () => {
      const i = Number(inp.dataset.i);
      const f = inp.dataset.f;
      cfg.services[i][f] = inp.value === "" ? (f === "lastKm" || f === "lastDate" ? "" : Number(inp.value)) : (f === "lastKm" || f === "lastDate" ? inp.value : Number(inp.value));
      save(cfg);
    });
  });
}

function renderResults() {
  const out = $("results");
  try {
    const rows = computeStatuses({ odometer: cfg.odometer, today: $("today").value, services: cfg.services });
    const order = { overdue: 0, "due-soon": 1, ok: 2 };
    rows.sort((a, b) => order[a.status] - order[b.status]);
    const items = rows.map((r) => {
      const st = STATUS[r.status];
      const km = r.byKm ? `باقٍ ${Math.max(r.byKm.kmLeft, 0)} كم (الحد ${r.byKm.nextKm.toLocaleString("ar-EG")})` : "بلا فترة كيلومتر";
      const tm = r.byTime ? `باقٍ ${Math.max(r.byTime.daysLeft, 0)} يوم (حد ${r.byTime.nextDate})` : "بلا فترة زمنية";
      return `<li class="svc-status ${st.cls}">
        <div><strong>${esc(r.name)}</strong> <span class="tag ${st.cls}">${st.label}</span></div>
        <small>${km} — ${tm}</small>
      </li>`;
    }).join("");
    out.innerHTML = `<ul class="status-list">${items}</ul>
      <p class="hint">الحالة تُحسب بأسوأ الفترتين (أيهما يصله أولًا). الفترات أعلاه قابلة للتعديل — اضبطها وفق كتيّب مركبتك أو وكيل الصيانة.</p>`;
    $("calc-error").hidden = true;
  } catch (e) {
    $("calc-error").hidden = false;
    $("calc-error").textContent = e.message;
    out.innerHTML = "";
  }
}

$("odometer").addEventListener("change", () => {
  cfg.odometer = Number($("odometer").value || 0);
  save(cfg);
});
$("today").addEventListener("change", renderResults);
$("calc").addEventListener("click", renderResults);

$("today").value = new Date().toISOString().slice(0, 10);
renderForm();
renderResults();

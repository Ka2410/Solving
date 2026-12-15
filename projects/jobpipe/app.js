import { addApplication, moveTo, removeApplication, stats, followUps, STAGES, STAGE_LABELS } from "./core.js";

const els = {};
for (const id of ["company", "role", "appliedDate", "stage", "notes", "add", "error", "kpis", "followups", "tbody", "exportBtn", "importFile"]) {
  els[id] = document.getElementById(id);
}
const STORE = "jobpipe-v1";

function load() {
  try {
    const raw = localStorage.getItem(STORE);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function save(data) {
  try {
    localStorage.setItem(STORE, JSON.stringify(data));
  } catch {
    /* private mode: keep in memory */
  }
}

function isoToday() {
  return new Date().toISOString().slice(0, 10);
}

let list = load();

function option(stage) {
  const o = document.createElement("option");
  o.value = stage;
  o.textContent = STAGE_LABELS[stage];
  return o;
}

function render() {
  els.error.hidden = true;
  els.tbody.replaceChildren();
  const s = stats(list, isoToday());
  els.kpis.replaceChildren();
  const kpi = (num, label) => {
    const div = document.createElement("div");
    div.className = "kpi";
    const n = document.createElement("div");
    n.className = "num";
    n.textContent = num;
    const small = document.createElement("small");
    small.textContent = label;
    div.append(n, small);
    return div;
  };
  els.kpis.append(
    kpi(s.total, "إجمالي الطلبات"),
    kpi(s.applied, "مُرسلة فعلًا"),
    kpi(s.responseRate + "%", "معدل الاستجابة"),
    kpi(s.interviewRate + "%", "وصلت مقابلة"),
    kpi(s.avgDaysToResponse === null ? "—" : s.avgDaysToResponse, "متوسط أيام الرد"),
  );
  const follows = followUps(list, isoToday(), 14);
  els.followups.replaceChildren();
  if (follows.length) {
    for (const f of follows) {
      const p = document.createElement("p");
      p.className = "follow";
      p.textContent = "متابعة مستحسنة: " + f.company + " — " + f.role + " بلا حركة منذ " + f.lastUpdate + ".";
      els.followups.appendChild(p);
    }
  }
  if (list.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 4;
    td.className = "empty";
    td.textContent = "لا طلبات بعد — أضف أول طلب من النموذج أعلاه.";
    tr.appendChild(td);
    els.tbody.appendChild(tr);
    return;
  }
  for (const app of [...list].sort((a, b) => b.lastUpdate.localeCompare(a.lastUpdate))) {
    const tr = document.createElement("tr");
    const tdC = document.createElement("td");
    tdC.textContent = app.company + " — " + app.role;
    const tdD = document.createElement("td");
    tdD.textContent = app.appliedDate;
    const tdS = document.createElement("td");
    const sel = document.createElement("select");
    sel.className = "stage-select";
    sel.setAttribute("aria-label", "مرحلة " + app.company);
    for (const st of STAGES) sel.appendChild(option(st));
    sel.value = app.stage;
    sel.addEventListener("change", () => {
      list = moveTo(list, app.id, sel.value, isoToday());
      save(list);
      render();
    });
    tdS.appendChild(sel);
    const tdA = document.createElement("td");
    const del = document.createElement("button");
    del.type = "button";
    del.className = "btn small ghost";
    del.textContent = "حذف";
    del.setAttribute("aria-label", "حذف " + app.company);
    del.addEventListener("click", () => {
      list = removeApplication(list, app.id);
      save(list);
      render();
    });
    tdA.appendChild(del);
    tr.append(tdC, tdD, tdS, tdA);
    els.tbody.appendChild(tr);
  }
}

els.appliedDate.value = isoToday();
for (const st of STAGES) els.stage.appendChild(option(st));

els.add.addEventListener("click", () => {
  els.error.hidden = true;
  try {
    list = addApplication(list, {
      company: els.company.value,
      role: els.role.value,
      appliedDate: els.appliedDate.value,
      stage: els.stage.value,
      notes: els.notes.value,
    });
    save(list);
    for (const id of ["company", "role", "notes"]) els[id].value = "";
    render();
  } catch (err) {
    els.error.textContent = err.message;
    els.error.hidden = false;
  }
});

els.exportBtn.addEventListener("click", () => {
  const pre = document.createElement("pre");
  pre.textContent = JSON.stringify(list, null, 2);
  const w = window.open("", "_blank");
  if (w) {
    w.document.body.appendChild(pre);
    w.document.title = "jobpipe-export.json";
  }
});

els.importFile.addEventListener("change", () => {
  const file = els.importFile.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!Array.isArray(parsed)) throw new TypeError("ملف غير صالح.");
      list = parsed.filter((a) => a && a.id && STAGES.includes(a.stage));
      save(list);
      render();
    } catch (err) {
      els.error.textContent = "تعذر الاستيراد: " + err.message;
      els.error.hidden = false;
    }
  };
  reader.readAsText(file);
});

render();

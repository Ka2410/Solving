import { RULES, eligibility, historyStatus } from "./core.js";

const KEY = "bloodnext.v1";
const $ = (id) => document.getElementById(id);

function todayISO() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : { rule: "min56", history: [] };
    if (!Array.isArray(v.history)) throw new Error("bad");
    return { rule: String(v.rule || "min56"), history: v.history.filter(h => /^\d{4}-\d{2}-\d{2}$/.test(String(h))).sort() };
  } catch { return { rule: "min56", history: [] }; }
}
function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* بلا تخزين */ }
}

let state = load();

const sel = $("f-rule");
for (const r of RULES) {
  const opt = document.createElement("option");
  opt.value = r.id;
  opt.textContent = r.name;
  sel.appendChild(opt);
}
sel.value = state.rule;
if (state.history.length > 0) $("f-last").value = state.history[state.history.length - 1];

function renderHistory() {
  const list = $("hist-list");
  list.innerHTML = "";
  $("hist-empty").hidden = state.history.length > 0;
  for (const [i, d] of [...state.history].reverse().entries()) {
    const li = document.createElement("li");
    li.className = "hist-row";
    const span = document.createElement("span");
    span.className = "date";
    span.textContent = d;
    const del = document.createElement("button");
    del.type = "button";
    del.className = "mini ghost";
    del.textContent = "حذف";
    del.addEventListener("click", () => {
      state.history.splice(state.history.length - 1 - i, 1);
      save(state);
      renderHistory();
      $("results").hidden = true;
    });
    li.append(span, del);
    list.appendChild(li);
  }
}

function compute() {
  const last = state.history.length > 0 ? state.history[state.history.length - 1] : $("f-last").value;
  try {
    const res = state.history.length > 0
      ? historyStatus(state.history, state.rule, todayISO())
      : eligibility(state.rule, last, todayISO());
    const verdict = $("verdict");
    verdict.classList.remove("eligible", "waiting");
    if (res.eligible) {
      verdict.classList.add("eligible");
      verdict.textContent = "أنت مؤهل للحساب الآن ✅";
    } else {
      verdict.classList.add("waiting");
      verdict.textContent = "باقٍ " + res.daysLeft + " يومًا — موعدك: " + res.nextDate;
    }
    const details = $("details");
    details.innerHTML = "";
    const items = [
      "الفاصل المرجعي: " + RULES.find(r => r.id === state.rule).name,
      "آخر تبرع: " + (res.lastDonation || last),
      "الأهلية القادمة: " + res.nextDate,
    ];
    if (res.annualMax !== undefined) {
      items.push("تبرعات آخر 12 شهرًا: " + res.donationsLast12Months + " (حد أقصى تقديري وفق هذا الفاصل: " + res.annualMax + ")");
    }
    for (const t of items) {
      const li = document.createElement("li");
      li.textContent = t;
      details.appendChild(li);
    }
    $("results").hidden = false;
  } catch (err) { alert(err.message); }
}

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  state.rule = sel.value;
  const last = $("f-last").value;
  if (state.history.length === 0 && last) {
    state.history.push(last);
    state.history.sort();
  }
  save(state);
  renderHistory();
  compute();
});

$("hist-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const d = $("f-add").value;
  if (!d) return;
  if (state.history.includes(d)) { alert("التاريخ مسجل بالفعل."); return; }
  state.history.push(d);
  state.history.sort();
  save(state);
  $("f-add").value = "";
  $("f-last").value = state.history[state.history.length - 1];
  renderHistory();
  compute();
});

$("btn-clear").addEventListener("click", () => {
  if (confirm("مسح سجل تبرعاتك من هذا المتصفح؟")) {
    state = { rule: state.rule, history: [] };
    save(state);
    $("f-last").value = "";
    $("results").hidden = true;
    renderHistory();
  }
});

sel.addEventListener("change", () => {
  state.rule = sel.value;
  save(state);
  if (state.history.length > 0 || $("f-last").value) compute();
});

renderHistory();

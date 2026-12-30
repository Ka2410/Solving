import { addKid, nextAllowanceDate, addTx, balance, kindTotals, goalProgress, splitSuggestion, WEEKDAYS_AR } from "./core.js";

const KEY = "pocketbank.v1";
const $ = (id) => document.getElementById(id);

function todayISO() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : { kids: [], txs: [], goals: {} };
    if (!Array.isArray(v.kids) || !Array.isArray(v.txs)) throw new Error("bad");
    return { kids: v.kids, txs: v.txs, goals: (v.goals && typeof v.goals === "object") ? v.goals : {} };
  } catch { return { kids: [], txs: [], goals: {} }; }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* بلا تخزين */ }
}

let state = load();

const daySel = $("k-day");
WEEKDAYS_AR.forEach((d, i) => {
  const opt = document.createElement("option");
  opt.value = String(i);
  opt.textContent = d;
  daySel.appendChild(opt);
});
daySel.value = "4";

const KIND_TEXT = { allowance: "مصروف", save: "توفير", spend: "صرف", donate: "تصدّق" };
const KIND_CLASS = { allowance: "t-all", save: "t-save", spend: "t-spend", donate: "t-donate" };

function renderKids() {
  const list = $("kids-list");
  list.innerHTML = "";
  $("kids-empty").hidden = state.kids.length > 0;
  const kidSel = $("t-kid");
  kidSel.innerHTML = "";
  for (const kid of state.kids) {
    const li = document.createElement("li");
    const name = document.createElement("span");
    name.className = "kid-name"; name.textContent = kid.name;
    const meta = document.createElement("span");
    meta.className = "meta";
    meta.textContent = "مصروف " + kid.weekly + " كل " + WEEKDAYS_AR[kid.day] + " — القادم: " + nextAllowanceDate(kid, todayISO());
    const del = document.createElement("button");
    del.type = "button"; del.className = "mini ghost"; del.textContent = "حذف";
    del.addEventListener("click", () => {
      state.kids = state.kids.filter(k => k.id !== kid.id);
      state.txs = state.txs.filter(t => t.kidId !== kid.id);
      delete state.goals[kid.id];
      save();
      renderAll();
    });
    li.append(name, meta, del);
    list.appendChild(li);

    const opt = document.createElement("option");
    opt.value = kid.id;
    opt.textContent = kid.name;
    kidSel.appendChild(opt);
  }
}

function renderLedgers() {
  const box = $("ledgers");
  box.innerHTML = "";
  $("led-empty").hidden = state.kids.length > 0;
  for (const kid of state.kids) {
    const div = document.createElement("div");
    div.className = "ledger";
    const h = document.createElement("h3");
    h.textContent = kid.name;
    div.appendChild(h);
    const bal = document.createElement("p");
    bal.className = "balance";
    bal.textContent = "الرصيد: " + balance(state.txs, kid.id);
    div.appendChild(bal);
    const totals = kindTotals(state.txs, kid.id);
    const totalsRow = document.createElement("p");
    totalsRow.className = "totals";
    for (const k of Object.keys(totals)) {
      const span = document.createElement("span");
      span.className = KIND_CLASS[k];
      span.textContent = KIND_TEXT[k] + ": " + totals[k];
      totalsRow.appendChild(span);
    }
    div.appendChild(totalsRow);
    const goal = state.goals[kid.id];
    if (goal) {
      try {
        const prog = goalProgress(balance(state.txs, kid.id), goal);
        const goalLine = document.createElement("p");
        goalLine.className = "goal";
        goalLine.textContent = prog.reached
          ? "🎉 وصل لهدفه: " + goal
          : "هدف: " + goal + " — بقي " + prog.remaining + " (" + prog.pct + "%)";
        div.appendChild(goalLine);
        const bar = document.createElement("div");
        bar.className = "goal-bar";
        const fill = document.createElement("div");
        fill.className = "goal-fill";
        fill.style.width = prog.pct + "%";
        bar.appendChild(fill);
        div.appendChild(bar);
      } catch { /* هدف غير صالح يُتجاهل */ }
    }
    const txsOf = state.txs.filter(t => t.kidId === kid.id).slice(-5).reverse();
    if (txsOf.length > 0) {
      const ul = document.createElement("ul");
      for (const t of txsOf) {
        const li = document.createElement("li");
        li.textContent = t.date + " — " + KIND_TEXT[t.kind] + " " + t.amount + (t.note ? " (" + t.note + ")" : "");
        ul.appendChild(li);
      }
      div.appendChild(ul);
    }
    box.appendChild(div);
  }
}

function renderSplitHint() {
  const amount = Number($("t-amount").value);
  const line = $("split-line");
  if (!Number.isInteger(amount) || amount < 1) { line.textContent = ""; return; }
  try {
    const p = splitSuggestion(amount);
    line.textContent = "اقتراح تقسيم لـ" + amount + ": وفر " + p.save + "، تصدّق " + p.donate + "، اصرف " + p.spend + " (قابلة للتعديل — احواروا فيها معًا).";
  } catch { line.textContent = ""; }
}

function renderAll() { renderKids(); renderLedgers(); renderSplitHint(); }

$("kid-form").addEventListener("submit", (e) => {
  e.preventDefault();
  try {
    state.kids = addKid(state.kids, {
      name: $("k-name").value,
      weekly: Number($("k-weekly").value),
      day: Number($("k-day").value),
    });
    save();
    $("k-name").value = "";
    renderAll();
  } catch (err) { alert(err.message); }
});

$("tx-form").addEventListener("submit", (e) => {
  e.preventDefault();
  try {
    state.txs = addTx(state.txs, {
      kidId: $("t-kid").value,
      kind: $("t-kind").value,
      amount: Number($("t-amount").value),
      date: $("t-date").value,
      note: $("t-note").value,
    });
    save();
    $("t-note").value = "";
    renderAll();
  } catch (err) { alert(err.message); }
});

$("t-amount").addEventListener("input", renderSplitHint);

$("t-kid").addEventListener("change", () => {
  const kid = state.kids.find(k => k.id === $("t-kid").value);
  const goalText = prompt("هدف توفير " + (kid ? kid.name : "") + " (رقم، أو أتركه فارغًا للإلغاء):", state.goals[$("t-kid").value] || "");
  if (goalText === null) return;
  const g = goalText.trim() === "" ? null : Number(goalText);
  if (g === null) delete state.goals[$("t-kid").value];
  else if (Number.isInteger(g) && g > 0) state.goals[$("t-kid").value] = g;
  else { alert("هدف غير صالح."); return; }
  save();
  renderAll();
});

$("t-date").value = todayISO();
renderAll();

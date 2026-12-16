import { createGameya, togglePayment, summarize } from "./core.js";

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function load() {
  try {
    const raw = localStorage.getItem("gameya-state");
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function save(g) {
  try { localStorage.setItem("gameya-state", JSON.stringify(g)); } catch { /* وضع خاص: تجاهل */ }
}

function fmt(n) {
  return Number(n).toLocaleString("ar-EG", { maximumFractionDigits: 0 });
}

let state = load();

function renderSetup() {
  const s = state || {};
  $("g-name").value = s.name ?? "";
  $("g-amount").value = s.monthlyAmount ?? 1000;
  $("g-start").value = s.startMonth ?? "2027-01";
  $("g-members").value = s.members ? s.members.join("\n") : "أحمد\nسارة\nمنى\nخالد\nريم";
}

function start() {
  const out = $("board");
  const members = $("g-members").value.split(/\n+/).map((x) => x.trim()).filter(Boolean);
  try {
    state = createGameya({
      name: $("g-name").value,
      monthlyAmount: $("g-amount").value,
      members,
      startMonth: $("g-start").value,
    });
    save(state);
    renderBoard();
  } catch (e) {
    out.hidden = false;
    out.innerHTML = `<p class="error" role="alert">${esc(e.message)}</p>`;
  }
}

function renderBoard() {
  const out = $("board");
  out.hidden = false;
  const cycles = state.cycles.map((c, i) => {
    const paid = c.paidFrom.length;
    const all = state.members.length;
    const cls = paid === all ? "done" : paid > 0 ? "partial" : "pending";
    const memberBtns = state.members.map((m) => {
      const on = c.paidFrom.includes(m);
      return `<button type="button" class="pay ${on ? "on" : ""}" data-cycle="${i}" data-member="${esc(m)}" aria-pressed="${on}">${on ? "✓" : ""} ${esc(m)}</button>`;
    }).join("");
    return `<div class="cycle ${cls}">
      <div class="cycle-head"><strong>دورة ${i + 1} — ${c.month}</strong><span>المستلم: ${esc(c.recipient)}</span><span class="pill">${paid}/${all}</span></div>
      <div class="pay-grid">${memberBtns}</div>
    </div>`;
  }).join("");

  // الملخص حتى آخر دورة كاملة العرض (تُدار يدويًا من المستخدم لاحقًا عبر الأزرار)
  const upto = Math.max(state.currentCycle ?? 0, 0);
  let s;
  try { s = summarize(state, Math.min(upto, state.cycles.length - 1)); } catch { s = summarize(state, 0); }
  const late = s.lateFrom.map((x) => `<li>${esc(x.member)} — دورة ${x.cycle + 1} (${x.month})</li>`).join("");

  out.innerHTML = `
    <div class="summary">
      <div class="stat"><span>المتوقع حتى الدورة ${s.uptoCycle + 1}</span><strong>${fmt(s.expected)}</strong></div>
      <div class="stat"><span>المُحصَّل</span><strong>${fmt(s.collected)}</strong></div>
      <div class="stat warn"><span>العجز</span><strong>${fmt(s.outstanding)}</strong></div>
    </div>
    <label class="upto">الدورة الحالية للجمعية
      <select id="upto">${state.cycles.map((_, i) => `<option value="${i}" ${i === upto ? "selected" : ""}>دورة ${i + 1} — ${state.cycles[i].month}</option>`).join("")}</select>
    </label>
    ${s.nextCycle ? `<p class="next">الدورة القادمة: دورة ${s.nextCycle.index + 1} (${s.nextCycle.month}) — المستلم: <strong>${esc(s.nextCycle.recipient)}</strong></p>` : `<p class="next">انتهت جميع الدورات ✓</p>`}
    ${late ? `<div class="late"><h3>متأخرات</h3><ul>${late}</ul></div>` : `<p class="hint">لا متأخرات حتى الآن ✓</p>`}
    <div class="cycles">${cycles}</div>`;
  $("upto").addEventListener("change", (e) => {
    state.currentCycle = Number(e.target.value);
    save(state);
    renderBoard();
  });
  out.querySelectorAll(".pay").forEach((b) => {
    b.addEventListener("click", () => {
      state = togglePayment(state, Number(b.dataset.cycle), b.dataset.member);
      save(state);
      renderBoard();
    });
  });
}

$("start").addEventListener("click", start);
$("reset").addEventListener("click", () => {
  if (!confirm("سيتم حذف بيانات الجمعية المحفوظة محليًا. متابعة؟")) return;
  try { localStorage.removeItem("gameya-state"); } catch { /* تجاهل */ }
  state = null;
  renderSetup();
  $("board").hidden = true;
  $("board").innerHTML = "";
});
renderSetup();
if (state) renderBoard();

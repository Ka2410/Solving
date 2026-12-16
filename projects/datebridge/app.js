import { gregorianToHijri, hijriToGregorian, ageBetween, extractDates, HIJRI_MONTHS } from "./core.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function show(el, ok, msg) {
  el.hidden = false;
  el.textContent = msg;
  el.classList.toggle("error", !ok);
}

function initTabs() {
  const tabs = document.querySelectorAll("[role=tab]");
  const panels = document.querySelectorAll("[role=tabpanel]");
  const activate = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach((p) => { p.hidden = p.id !== tab.getAttribute("aria-controls"); });
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => activate(t));
    t.addEventListener("keydown", (e) => {
      const dir = e.key === "ArrowLeft" ? 1 : e.key === "ArrowRight" ? -1 : 0; // RTL
      if (!dir) return;
      e.preventDefault();
      const next = tabs[(i + dir + tabs.length) % tabs.length];
      next.focus();
      activate(next);
    });
  });
}

function renderHijri(h, iso) {
  return `<div class="big-number">${h.hd} ${esc(h.monthName)} ${h.hy} هـ</div>
  <p class="sub">موافق ${iso} م — الشهر الهجري رقم ${h.hm} من 12.</p>`;
}

function bindG2H() {
  $("g2h-btn").addEventListener("click", () => {
    const out = $("g2h-out");
    try {
      const iso = $("g2h-date").value;
      const h = gregorianToHijri(iso);
      out.hidden = false;
      out.innerHTML = renderHijri(h, iso);
    } catch (e) { show(out, false, e.message); }
  });
}

function bindH2G() {
  $("h2g-btn").addEventListener("click", () => {
    const out = $("h2g-out");
    try {
      const r = hijriToGregorian($("h2g-y").value, $("h2g-m").value, $("h2g-d").value);
      const h = gregorianToHijri(r.iso);
      out.hidden = false;
      out.innerHTML = `<div class="big-number">${r.iso} م</div>
        <p class="sub">${r.approx ? "تنبيه: هذا اليوم غير موجود في أم القرى؛ أُرجع أقرب يوم (30 " + esc(h.monthName) + ")." : `${h.hd} ${esc(h.monthName)} ${h.hy} هـ`}.</p>`;
    } catch (e) { show(out, false, e.message); }
  });
}

function bindAge() {
  $("age-btn").addEventListener("click", () => {
    const out = $("age-out");
    try {
      const a = ageBetween($("age-birth").value, $("age-on").value || todayIso());
      out.hidden = false;
      out.innerHTML = `<div class="big-number">${a.years} سنة، ${a.months} شهر، ${a.days} يوم</div>
        <p class="sub">مناسبة استمارات والوثائق الرسمية.</p>`;
    } catch (e) { show(out, false, e.message); }
  });
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function bindExtract() {
  $("ext-btn").addEventListener("click", () => {
    const out = $("ext-out");
    try {
      const found = extractDates($("ext-text").value);
      out.hidden = false;
      if (found.length === 0) {
        out.innerHTML = `<p class="sub">لم يُعثر على تواريخ بأشكال مدعومة: 2026-01-15 أو 15/1/2026 أو 15 يناير 2026.</p>`;
        return;
      }
      const rows = found.map((f) => `<tr><td><code dir="ltr">${esc(f.raw)}</code></td><td><code dir="ltr">${f.iso}</code></td><td>${f.kind}</td></tr>`).join("");
      out.innerHTML = `<table><thead><tr><th>كما وردت</th><th>ISO</th><th>النمط</th></tr></thead><tbody>${rows}</tbody></table>
        <p class="hint">عدد التواريخ: ${found.length}</p>`;
    } catch (e) { show(out, false, e.message); }
  });
}

initTabs();
bindG2H();
bindH2G();
bindAge();
bindExtract();
$("g2h-date").value = todayIso();

import { plan, suggestSeason, SEASONS } from "./core.js";

const els = {};
for (const id of ["target", "targetDate", "saved", "monthly", "calc", "error", "result", "printBtn"]) {
  els[id] = document.getElementById(id);
}

function money(n) {
  return new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 0 }).format(n) + " ج.م";
}

function isoToday() {
  return new Date().toISOString().slice(0, 10);
}

function run() {
  els.error.hidden = true;
  try {
    const r = plan({
      targetAmount: els.target.value,
      targetDate: els.targetDate.value,
      currentSavings: els.saved.value,
      monthlyContribution: els.monthly.value,
      refDate: isoToday(),
    });
    const wrap = document.createElement("div");
    const status = document.createElement("p");
    status.className = "status " + (r.onTrack ? "ok" : "late");
    status.textContent = r.onTrack ? "على الطريق الصحيح ✓" : "أنت متأخر عن الهدف";
    const bar = document.createElement("div");
    bar.className = "progressbar";
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuenow", r.progress);
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");
    const fill = document.createElement("i");
    fill.style.width = r.progress + "%";
    bar.appendChild(fill);
    wrap.append(status, bar);
    const rows = [
      ["الأشهر المتبقية حتى موعدك", r.months + " شهرًا"],
      ["المتبقي على الهدف", money(r.remaining)],
      ["المطلوب ادخاره شهريًا", money(r.requiredMonthly)],
      ["ما ستكون عليه مدخراتك في الموعد", money(r.projected)],
    ];
    if (!r.onTrack) rows.push(["الفجوة", money(r.gap)], ["زيادة مطلوبة شهريًا", money(r.extraNeeded)]);
    for (const [label, val] of rows) {
      const p = document.createElement("p");
      p.className = "planline";
      const l = document.createElement("span"); l.textContent = label;
      const v = document.createElement("strong"); v.textContent = val;
      p.append(l, v);
      wrap.appendChild(p);
    }
    const season = suggestSeason(r.projected);
    const h = document.createElement("h2");
    h.style.marginTop = "16px";
    h.textContent = "مواسم 2027 كمرجع (أسعار معلنة)";
    const table = document.createElement("table");
    table.className = "seasons";
    const tr = document.createElement("tr");
    for (const head of ["الموسم", "يبدأ من", "متوسط معلن"]) { const th = document.createElement("th"); th.textContent = head; tr.appendChild(th); }
    table.appendChild(tr);
    for (const s of SEASONS) {
      const row = document.createElement("tr");
      if (season && season.id === s.id) row.className = "pick";
      for (const v of [s.label + (season && season.id === s.id ? " (ضمن وصولك)" : ""), money(s.low), money(s.typical)]) {
        const td = document.createElement("td"); td.textContent = v; row.appendChild(td);
      }
      table.appendChild(row);
    }
    wrap.append(h, table);
    els.result.hidden = false;
    els.result.replaceChildren(wrap);
  } catch (err) {
    els.result.hidden = true;
    els.result.replaceChildren();
    els.error.textContent = err.message;
    els.error.hidden = false;
  }
}

els.calc.addEventListener("click", run);
els.printBtn.addEventListener("click", () => window.print());

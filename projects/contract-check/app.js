import { checkContract } from "./core.js";

const els = {};
for (const id of ["written", "copies", "probationMonths", "probationUsedBefore", "raisePercent", "dailyHours", "weeklyHours", "paidWeeklyRest", "wageDefined", "wageInForeignCurrency", "annualLeaveGranted", "calc", "error", "result"]) {
  els[id] = document.getElementById(id);
}

function val(id) {
  const v = els[id].value;
  if (v === "" || v === "na") return id === "probationUsedBefore" || id === "paidWeeklyRest" || id === "annualLeaveGranted" ? null : null;
  if (v === "yes") return true;
  if (v === "no") return false;
  return v;
}

function run() {
  els.error.hidden = true;
  try {
    const answers = {
      written: els.written.value === "oral" ? "oral" : val("written"),
      copies: Number(els.copies.value) || null,
      probationMonths: els.probationMonths.value === "" ? null : Number(els.probationMonths.value),
      probationUsedBefore: val("probationUsedBefore"),
      raisePercent: els.raisePercent.value === "" ? null : Number(els.raisePercent.value),
      dailyHours: els.dailyHours.value === "" ? null : Number(els.dailyHours.value),
      weeklyHours: els.weeklyHours.value === "" ? null : Number(els.weeklyHours.value),
      paidWeeklyRest: val("paidWeeklyRest"),
      wageDefined: val("wageDefined") === false ? false : true,
      wageInForeignCurrency: val("wageInForeignCurrency") === true,
      annualLeaveGranted: val("annualLeaveGranted"),
    };
    if (els.written.value === "") answers.written = null;
    const r = checkContract(answers);
    const wrap = document.createElement("div");
    const score = document.createElement("div");
    score.className = "score";
    const sval = document.createElement("div");
    sval.className = "val";
    sval.textContent = r.score + "%";
    const sdesc = document.createElement("span");
    sdesc.textContent = "بنود سليمة: " + r.counts.ok + " — تنبيهات: " + r.counts.warning + " — مخالفات: " + r.counts.violation;
    score.append(sval, sdesc);
    wrap.appendChild(score);
    for (const item of r.results) {
      const div = document.createElement("div");
      div.className = "item " + item.status;
      const h = document.createElement("h3");
      const b = document.createElement("span");
      b.className = "badge " + item.status;
      b.textContent = item.status === "ok" ? "سليم" : item.status === "warn" ? "تنبيه" : item.status === "warning" ? "تنبيه" : "مخالفة محتملة";
      h.append(document.createTextNode(item.title + " "), b);
      const p = document.createElement("p");
      p.textContent = item.message;
      p.style.margin = "6px 0";
      const law = document.createElement("p");
      law.className = "law";
      law.textContent = "السند: " + item.law;
      div.append(h, p, law);
      wrap.appendChild(div);
    }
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

import { buildLedger } from "./core.js";

const els = {};
for (const id of ["hireDate", "refDate", "age", "usedDays", "carriedOver", "monthlyWage", "isDisabled", "isRemote", "calc", "error", "result", "printBtn"]) {
  els[id] = document.getElementById(id);
}

function isoToday() {
  return new Date().toISOString().slice(0, 10);
}

function money(n) {
  return new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 0 }).format(n) + " ج.م";
}

function card(num, label) {
  const div = document.createElement("div");
  div.className = "card";
  const n = document.createElement("div");
  n.className = "num";
  n.textContent = num;
  const s = document.createElement("small");
  s.textContent = label;
  div.append(n, s);
  return div;
}

function run() {
  els.error.hidden = true;
  try {
    const r = buildLedger({
      hireDate: els.hireDate.value,
      refDate: els.refDate.value,
      age: els.age.value,
      isDisabled: els.isDisabled.checked,
      isRemote: els.isRemote.checked,
      usedDays: els.usedDays.value,
      carriedOver: els.carriedOver.value,
      monthlyWage: els.monthlyWage.value,
    });
    const cards = document.createElement("div");
    cards.className = "cards";
    cards.append(
      card(r.annual, "الاستحقاق السنوي (م.124)"),
      card(r.accrued, "المتراكم حتى اليوم"),
      card(r.used, "المستخدم"),
      card(r.remaining, "الرصيد المتاح"),
    );
    const wrap = document.createElement("div");
    wrap.className = "ledger";
    wrap.appendChild(cards);
    if (r.payoutValue !== null) {
      const row = document.createElement("p");
      row.className = "total-row";
      row.append("قيمة الرصيد كتعويض بديل (م.125)", Object.assign(document.createElement("span"), { textContent: money(r.payoutValue) }));
      wrap.appendChild(row);
    }
    if (r.warnings.length) {
      const ul = document.createElement("ul");
      ul.className = "warnings";
      for (const w of r.warnings) { const li = document.createElement("li"); li.textContent = w; ul.appendChild(li); }
      wrap.appendChild(ul);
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

els.refDate.value = isoToday();
els.calc.addEventListener("click", run);
els.printBtn.addEventListener("click", () => window.print());

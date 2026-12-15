import { applianceCosts, TARIFFS, FLAT_RATE, FLAT_THRESHOLD } from "./core.js";

const els = {};
for (const id of ["baseline", "days", "addAppliance", "appliances", "calc", "error", "result", "printBtn"]) {
  els[id] = document.getElementById(id);
}

const defaults = [
  { name: "تكييف سبليت 1.5 حصان", watts: 1500, hoursPerDay: 8 },
  { name: "ثلاجة", watts: 150, hoursPerDay: 24 },
  { name: "سخان كهربائي", watts: 2000, hoursPerDay: 1 },
];

function money(n) {
  return new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(n) + " ج.م";
}

function applianceRow(app = { name: "", watts: "", hoursPerDay: "" }) {
  const div = document.createElement("div");
  div.className = "row";
  const mk = (label, value, type, min, max, step) => {
    const l = document.createElement("label");
    l.textContent = label;
    const i = document.createElement("input");
    i.type = type; i.value = value; i.min = min; i.max = max; i.step = step;
    l.appendChild(i);
    return { l, i };
  };
  const name = mk("الجهاز", app.name, "text");
  const watts = mk("القدرة (واط)", app.watts, "number", 1, 50000, 10);
  const hours = mk("ساعات/يوم", app.hoursPerDay, "number", 0.5, 24, 0.5);
  const del = document.createElement("button");
  del.type = "button"; del.className = "btn small ghost"; del.textContent = "حذف";
  del.setAttribute("aria-label", "حذف الجهاز");
  del.addEventListener("click", () => div.remove());
  div.append(name.l, watts.l, hours.l, del);
  return div;
}

function collectAppliances() {
  return [...els.appliances.querySelectorAll(".row")].map((row) => {
    const inputs = row.querySelectorAll("input");
    return { name: inputs[0].value, watts: inputs[1].value, hoursPerDay: inputs[2].value };
  }).filter((a) => a.watts !== "" && a.hoursPerDay !== "");
}

function run() {
  els.error.hidden = true;
  try {
    const r = applianceCosts({ baselineKwh: els.baseline.value, days: els.days.value, appliances: collectAppliances() });
    const wrap = document.createElement("div");
    const base = document.createElement("p");
    base.className = "billline";
    base.append("فاتورتك الحالية (أساس " + Math.round(r.baseline) + " ك.و.ه)", Object.assign(document.createElement("strong"), { textContent: money(r.baselineBill) }));
    wrap.appendChild(base);
    for (const row of r.rows) {
      const p = document.createElement("p");
      p.className = "billline";
      p.append(row.name + " (" + row.kwh + " ك.و.ه/شهر)", Object.assign(document.createElement("strong"), { textContent: money(row.monthlyCost) }));
      wrap.appendChild(p);
    }
    const total = document.createElement("p");
    total.className = "totalbox";
    total.append("الفاتورة المتوقعة (" + Math.round(r.totalKwh) + " ك.و.ه)", Object.assign(document.createElement("span"), { className: "amount", textContent: money(r.totalBill) }));
    wrap.appendChild(total);
    if (r.warnings.length) {
      const ul = document.createElement("ul");
      ul.className = "warnings";
      for (const w of r.warnings) { const li = document.createElement("li"); li.textContent = w; ul.appendChild(li); }
      wrap.appendChild(ul);
    }
    const table = document.createElement("table");
    table.className = "tiers";
    const tr = document.createElement("tr");
    for (const h of ["الشريحة (ك.و.ه/شهر)", "السعر"]) { const th = document.createElement("th"); th.textContent = h; tr.appendChild(th); }
    table.appendChild(tr);
    for (let i = 0; i < TARIFFS.length; i++) {
      const row = document.createElement("tr");
      const from = i === 0 ? 0 : TARIFFS[i - 1].upTo + 1;
      const td1 = document.createElement("td");
      td1.textContent = from + " – " + TARIFFS[i].upTo;
      const td2 = document.createElement("td"); td2.textContent = TARIFFS[i].rate.toFixed(2) + " ج";
      row.append(td1, td2); table.appendChild(row);
    }
    const flatRow = document.createElement("tr");
    const f1 = document.createElement("td"); f1.textContent = "فوق " + FLAT_THRESHOLD + " (على كامل الاستهلاك)";
    const f2 = document.createElement("td"); f2.textContent = FLAT_RATE.toFixed(2) + " ج";
    flatRow.append(f1, f2); table.appendChild(flatRow);
    wrap.appendChild(table);
    els.result.hidden = false;
    els.result.replaceChildren(wrap);
  } catch (err) {
    els.result.hidden = true;
    els.result.replaceChildren();
    els.error.textContent = err.message;
    els.error.hidden = false;
  }
}

for (const app of defaults) els.appliances.appendChild(applianceRow(app));
els.addAppliance.addEventListener("click", () => els.appliances.appendChild(applianceRow()));
els.calc.addEventListener("click", run);
els.printBtn.addEventListener("click", () => window.print());

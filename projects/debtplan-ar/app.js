import { compareStrategies } from "./core.js";

const els = {};
for (const id of ["budget", "addDebt", "debts", "run", "error", "result", "printBtn"]) {
  els[id] = document.getElementById(id);
}

const defaults = [
  { name: "بطاقة ائتمان", balance: 10000, rate: 24, minPayment: 500 },
  { name: "قسط سيارة", balance: 40000, rate: 12, minPayment: 2000 },
];

function money(n) {
  return new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 0 }).format(n) + " ج.م";
}

function debtRow(d = { name: "", balance: "", rate: "", minPayment: "" }) {
  const div = document.createElement("div");
  div.className = "row";
  const mk = (label, value, type, step) => {
    const l = document.createElement("label");
    l.textContent = label;
    const i = document.createElement("input");
    i.type = type; i.value = value; i.step = step;
    l.appendChild(i);
    return { l, i };
  };
  const name = mk("اسم الدين", d.name, "text", null);
  const balance = mk("الرصيد", d.balance, "number", "100");
  const rate = mk("الفائدة السنوية %", d.rate, "number", "0.5");
  const minP = mk("القسط الأدنى", d.minPayment, "number", "50");
  const del = document.createElement("button");
  del.type = "button"; del.className = "btn small ghost"; del.textContent = "حذف";
  del.setAttribute("aria-label", "حذف الدين");
  del.addEventListener("click", () => div.remove());
  div.append(name.l, balance.l, rate.l, minP.l, del);
  return div;
}

function collect() {
  return [...els.debts.querySelectorAll(".row")].map((row) => {
    const i = row.querySelectorAll("input");
    return { name: i[0].value, balance: i[1].value, rate: i[2].value, minPayment: i[3].value };
  }).filter((d) => d.balance !== "" && d.minPayment !== "");
}

function planFor(r, title, win) {
  const div = document.createElement("div");
  div.className = "plan" + (win ? " win" : "");
  const h = document.createElement("h3");
  h.textContent = title + (win ? " (الأوفر)" : "");
  const m1 = document.createElement("p");
  m1.append("مدة السداد", Object.assign(document.createElement("strong"), { textContent: r.months + " شهرًا" }));
  const m2 = document.createElement("p");
  m2.append("إجمالي الفوائد", Object.assign(document.createElement("strong"), { textContent: money(r.totalInterest) }));
  const m3 = document.createElement("p");
  m3.append("ترتيب السداد", Object.assign(document.createElement("strong"), { textContent: r.payoffOrder.map((p) => p.name).join(" ← ") || "—" }));
  div.append(h, m1, m2, m3);
  return div;
}

function run() {
  els.error.hidden = true;
  try {
    const c = compareStrategies({ debts: collect(), monthlyBudget: els.budget.value });
    const wrap = document.createElement("div");
    const diff = Math.round((c.snowball.totalInterest - c.avalanche.totalInterest) * 100) / 100;
    const winner = diff > 0 ? "avalanche" : "snowball";
    const vs = document.createElement("div");
    vs.className = "vs";
    vs.append(planFor(c.snowball, "كرة الثلج (الأصغر أولًا)", winner === "snowball"), planFor(c.avalanche, "الانهيار الجليدي (الأعلى فائدة أولًا)", winner === "avalanche"));
    wrap.appendChild(vs);
    if (diff > 0) {
      const p = document.createElement("p");
      p.className = "note";
      p.textContent = "الانهيار الجليدي يوفر " + money(diff) + " فوائد هنا — لكن كرة الثلج تسدد دينًا كاملًا أولًا فتعطي دفعة نفسية أسرع؛ اختر ما ستبقى ملتزمًا به.";
      wrap.appendChild(p);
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

for (const d of defaults) els.debts.appendChild(debtRow(d));
els.addDebt.addEventListener("click", () => els.debts.appendChild(debtRow()));
els.run.addEventListener("click", run);
els.printBtn.addEventListener("click", () => window.print());

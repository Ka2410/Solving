import { netPay } from "./core.js";

const els = {};
for (const id of ["gross", "declaredWage", "exemption", "exemptBand", "others", "calc", "error", "result", "printBtn"]) {
  els[id] = document.getElementById(id);
}

function money(n) {
  return new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 0 }).format(n) + " ج.م";
}

function run() {
  els.error.hidden = true;
  try {
    const r = netPay({
      monthlyGross: els.gross.value,
      declaredWage: els.declaredWage.value,
      exemptionAnnual: els.exemption.value === "" ? 20000 : els.exemption.value,
      exemptBandAnnual: els.exemptBand.value === "" ? 40000 : els.exemptBand.value,
      otherDeductionsMonthly: els.others.value,
    });
    const rows = [
      ["التأمينات الاجتماعية (حصة العامل 11% من " + money(r.insuranceBase) + ")", money(r.insuranceMonthly)],
      ["الدخل الخاضع للضريبة سنويًا", money(r.taxable)],
      ["الضريبة السنوية", money(r.taxAnnual)],
      ["الضريبة الشهرية", money(r.taxMonthly)],
    ];
    const wrap = document.createElement("div");
    for (const [label, val] of rows) {
      const p = document.createElement("p");
      p.className = "payline";
      const l = document.createElement("span"); l.textContent = label;
      const v = document.createElement("strong"); v.textContent = val;
      p.append(l, v);
      wrap.appendChild(p);
    }
    const netBox = document.createElement("p");
    netBox.className = "netbox";
    netBox.append("الصافي الشهري التقديري", Object.assign(document.createElement("span"), { className: "amount", textContent: money(r.net) }));
    wrap.appendChild(netBox);
    const table = document.createElement("table");
    table.className = "bands";
    const thead = document.createElement("thead");
    const tr = document.createElement("tr");
    for (const h of ["الشريحة", "المعدل", "الضريبة"]) { const th = document.createElement("th"); th.textContent = h; tr.appendChild(th); }
    thead.appendChild(tr); table.appendChild(thead);
    const tbody = document.createElement("tbody");
    for (const b of r.bands) {
      const row = document.createElement("tr");
      const range = b.to === null ? "فوق " + money(b.from) : money(b.from) + " – " + money(b.to);
      for (const v of [range, Math.round(b.rate * 100) + "%", money(b.tax)]) {
        const td = document.createElement("td"); td.textContent = v; row.appendChild(td);
      }
      tbody.appendChild(row);
    }
    table.appendChild(tbody);
    wrap.appendChild(table);
    const ul = document.createElement("ul");
    ul.className = "warnings";
    for (const w of r.warnings) { const li = document.createElement("li"); li.textContent = w; ul.appendChild(li); }
    wrap.appendChild(ul);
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

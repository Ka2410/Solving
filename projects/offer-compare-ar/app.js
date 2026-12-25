// قارن عرضين — الواجهة.
import { compare, normalizeOffer } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 0 });

function readOffer(prefix, fallbackLabel) {
  return normalizeOffer({
    label: $(prefix + "-label").value.trim() || fallbackLabel,
    monthlyBase: $(prefix + "-base").value || 0,
    monthlyHousing: $(prefix + "-housing").value || 0,
    monthlyTransport: $(prefix + "-transport").value || 0,
    monthlyOther: $(prefix + "-other").value || 0,
    annualBonusPercent: $(prefix + "-bonus").value || 0,
    medicalAnnual: $(prefix + "-medical").value || 0,
    paidLeaveDays: $(prefix + "-leave").value || 0,
    daysPerWeek: $(prefix + "-days").value || 5,
    remoteDaysPerMonth: $(prefix + "-remote").value || 0,
    dailyCommuteCost: $(prefix + "-commute").value || 0,
  }, fallbackLabel);
}

function render() {
  try {
    const a = readOffer("a", "العرض الأول");
    const b = readOffer("b", "العرض الثاني");
    const c = compare(a, b);
    $("th-a").textContent = c.a.label;
    $("th-b").textContent = c.b.label;
    const body = $("rows");
    body.innerHTML = "";
    for (const row of c.rows) {
      const tr = document.createElement("tr");
      if (row.best) tr.className = "best";
      const winA = row.best && c.winner === "a";
      const winB = row.best && c.winner === "b";
      tr.innerHTML = "<th scope=\"row\">" + row.name + "</th>" +
        "<td>" + nf.format(row.a) + (winA ? '<span class="win">أعلى ✔</span>' : "") + "</td>" +
        "<td>" + nf.format(row.b) + (winB ? '<span class="win">أعلى ✔</span>' : "") + "</td>";
      body.appendChild(tr);
    }
    const v = $("verdict");
    if (c.winner === null) {
      v.textContent = "القيمتان السنويتان متكافئتان تمامًا على الورق (" + nf.format(c.a.total) + ") — القرار حينها لعوامل غير المال.";
      v.className = "verdict";
    } else {
      const w = c.winner === "a" ? c.a : c.b;
      const l = c.winner === "a" ? c.b : c.a;
      v.textContent = w.label + " أعلى بقيمة سنوية إجمالية " + nf.format(c.totalDiff) + " (" + nf.format(w.total) + " مقابل " + nf.format(l.total) + ").";
      v.className = "verdict ok";
    }
    $("result-panel").hidden = false;
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

document.querySelectorAll("#form input").forEach((el) => el.addEventListener("input", render));
render();

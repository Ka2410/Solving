// نوبتي — الواجهة.
import { parseCaregivers, parseDuties, parseExclusions, buildRotation, rotationSummary, WEEKDAYS_AR } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG");

$("build").addEventListener("click", () => {
  try {
    const caregivers = parseCaregivers($("caregivers").value);
    const duties = parseDuties($("duties").value);
    const exclusions = parseExclusions($("exclusions").value);
    const weeks = Number($("weeks").value);
    const result = buildRotation(caregivers, duties, weeks, exclusions);
    const s = rotationSummary(result, weeks);

    const table = $("rot-table");
    let html = "<thead><tr><th scope=\"col\">المهمة (اليوم)</th>";
    for (let w = 0; w < weeks; w++) html += "<th scope=\"col\">أسبوع " + nf.format(w + 1) + "</th>";
    html += "</tr></thead><tbody>";
    result.duties.forEach((duty, di) => {
      html += "<tr><th scope=\"row\">" + duty.name + " (" + WEEKDAYS_AR[duty.day] + ")</th>";
      for (let w = 0; w < weeks; w++) {
        const name = result.grid[w][di];
        html += name == null ? "<td class=\"none\">معلّقة</td>" : "<td>" + name + "</td>";
      }
      html += "</tr>";
    });
    html += "</tbody>";
    table.innerHTML = html;

    const blockedEl = $("blocked");
    if (s.blocked.length > 0) {
      blockedEl.textContent = "تنبيه: " + s.blocked.map((b) => "«" + b.duty + "» يوم " + WEEKDAYS_AR[b.day]).join("، ") + " — كل الأسماء مستثنونة في هذا اليوم، أزل استثناءً أو أضف اسمًا.";
      blockedEl.className = "verdict bad";
    } else {
      blockedEl.textContent = "";
    }

    const balance = $("balance");
    let bhtml = "<tr><th scope=\"row\">إجمالي النوبات لكل شخص</th><td>" +
      [...s.counts.entries()].map(([n, c]) => n + ": " + nf.format(c)).join("، ") + "</td></tr>";
    bhtml += "<tr><th scope=\"row\">توازن التوزيع (فرق أكبر وأصغر)</th><td>" +
      (s.spread <= 1 ? "عادل — الفرق " + nf.format(s.spread) : "غير متساوٍ (" + nf.format(s.spread) + ")") + "</td></tr>";
    if (s.unassigned > 0) bhtml += "<tr><th scope=\"row\">نوبات معلّقة</th><td>" + nf.format(s.unassigned) + "</td></tr>";
    balance.innerHTML = bhtml;

    $("out").hidden = false;
    $("err").textContent = "";
  } catch (err) {
    $("out").hidden = true;
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
});

$("print").addEventListener("click", () => window.print());

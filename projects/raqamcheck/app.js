// رقَمك — الواجهة.
import { checkPhone, formatGroups } from "./core.js";

const $ = (id) => document.getElementById(id);

function render() {
  try {
    const r = checkPhone($("phone").value);
    if (!r.valid) {
      $("res").innerHTML = "<tr><th scope=\"row\">الحالة</th><td class=\"bad\">غير صالح</td></tr>" +
        "<tr><th scope=\"row\">السبب</th><td>" + r.reason + "</td></tr>";
    } else {
      const rows = [
        ["الحالة", "صالح"],
        ["النوع", r.type === "mobile" ? "موبايل" : "أرضي — " + r.area],
        ["الصيغة المحلية", formatGroups(r.local)]
      ];
      if (r.type === "mobile") rows.push(["الشبكة الأصلية", r.operator]);
      rows.push(["الصيغة الدولية E.164", r.e164]);
      if (r.note) rows.push(["ملاحظة", r.note]);
      $("res").innerHTML = rows.map((p) =>
        "<tr" + (p[0] === "الصيغة الدولية E.164" ? " class=\"best\"" : "") + "><th scope=\"row\">" + p[0] + "</th><td>" + p[1] + "</td></tr>"
      ).join("");
    }
    $("err").textContent = "";
  } catch (err) {
    $("res").innerHTML = "";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("phone").addEventListener("input", render);
render();

// مُميَّز — الواجهة.
import { parseNationalId } from "./core.js";

const $ = (id) => document.getElementById(id);
const fmt = new Intl.DateTimeFormat("ar-EG", { dateStyle: "long" });

function render() {
  const out = $("out");
  try {
    const r = parseNationalId($("nid").value);
    const parts = [
      ["تاريخ الميلاد", fmt.format(new Date(r.birth + "T00:00:00Z"))],
      ["محافظة الميلاد", r.governorate + " (كود " + r.code + ")"],
      ["النوع", r.gender],
      ["الرقم المسلسل", r.serial]
    ];
    out.innerHTML = parts.map((p) =>
      "<tr><th scope=\"row\">" + p[0] + "</th><td>" + p[1] + "</td></tr>"
    ).join("");
    $("err").textContent = "";
  } catch (err) {
    out.innerHTML = "";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("nid").addEventListener("input", render);
render();

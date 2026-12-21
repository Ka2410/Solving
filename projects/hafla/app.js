// حَفلة — الواجهة.
import { DEFAULT_ITEMS, quantities, riceWater } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 1 });

const itemsHost = $("items");
DEFAULT_ITEMS.forEach((it) => {
  const wrap = document.createElement("div");
  wrap.className = "field";
  const label = document.createElement("label");
  label.setAttribute("for", "f-" + it.key);
  label.textContent = it.label + " للفرد (" + it.unit + ")";
  const input = document.createElement("input");
  input.type = "number"; input.min = "1"; input.step = "any";
  input.value = it.perPerson; input.id = "f-" + it.key; input.dataset.key = it.key;
  input.addEventListener("input", render);
  wrap.append(label, input);
  itemsHost.append(wrap);
});

function readItems() {
  return DEFAULT_ITEMS.map((it) => ({
    ...it,
    perPerson: document.querySelector("#f-" + it.key).value
  }));
}

function render() {
  try {
    const rows = quantities($("guests").value, readItems());
    $("out").innerHTML = rows.map((r) =>
      "<tr><td>" + r.label + "</td><td>" + document.querySelector("#f-" + r.key).value + " " +
      (DEFAULT_ITEMS.find((d) => d.key === r.key).unit) + "</td><td>" + r.display +
      (r.cooked ? "<br><small>" + r.cooked + "</small>" : "") + "</td></tr>"
    ).join("");
    const rice = rows.find((r) => r.key === "rice");
    if (rice) {
      const kg = parseFloat(rice.display);
      const rw = document.createElement("tr");
      rw.innerHTML = "<th scope=\"row\">ماء طهي الأرز (1.5×)</th><td colspan=\"2\">" + nf.format(riceWater(kg)) + " لتر</td>";
      const old = document.getElementById("ricewater");
      if (old) old.remove();
      rw.id = "ricewater";
      $("out").append(rw);
    }
    $("err").textContent = "";
  } catch (err) {
    $("out").innerHTML = "";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("guests").addEventListener("input", render);
render();

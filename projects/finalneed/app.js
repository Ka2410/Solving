// نهايتي — الواجهة.
import { finalNeed, messageFor } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(n);

function readItems() {
  const rows = [...document.querySelectorAll("#items .row")];
  return rows.map((row) => ({
    score: row.querySelector(".score").value,
    weight: row.querySelector(".weight").value
  })).filter((i) => String(i.score).trim() !== "" && String(i.weight).trim() !== "")
    .map((i) => ({ score: Number(i.score), weight: Number(i.weight) }));
}

function render() {
  try {
    const target = Number($("target").value);
    const fw = Number($("finalWeight").value);
    const r = finalNeed(readItems(), fw, target);
    $("current").textContent = nf(r.current) + "٪";
    $("need").textContent = r.verdict === "impossible" ? "أكثر من 100٪" : nf(Math.max(0, r.need)) + "٪";
    $("verdict").textContent = messageFor(r, target);
    $("verdict").className = "verdict " + r.verdict;
    $("err").textContent = "";
  } catch (err) {
    ["current", "need"].forEach((id) => ($(id).textContent = "—"));
    $("verdict").textContent = "";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("add").addEventListener("click", () => {
  const row = document.createElement("div");
  row.className = "row";
  row.innerHTML =
    '<div class="field"><label>الدرجة ٪</label><input type="number" class="score" min="0" max="100" step="any" placeholder="75"></div>' +
    '<div class="field"><label>الوزن ٪</label><input type="number" class="weight" min="0" max="100" step="any" placeholder="30"></div>' +
    '<button type="button" class="remove" aria-label="حذف الصف">حذف</button>';
  row.querySelector(".remove").addEventListener("click", () => { row.remove(); render(); });
  row.querySelectorAll("input").forEach((i) => i.addEventListener("input", render));
  $("items").appendChild(row);
});

["target", "finalWeight"].forEach((id) => $(id).addEventListener("input", render));
render();

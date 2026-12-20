// خزانتي — الواجهة.
import { reconcile, statusLabel, DENOMS, DENOM_LABELS, toExportRecord } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(n);

function buildCountInputs() {
  $("denoms").innerHTML = DENOMS.map((dv) =>
    '<div class="field"><label for="c' + dv + '">' + DENOM_LABELS[dv] + '</label>' +
    '<input type="number" id="c' + dv + '" min="0" step="1" data-denom="' + dv + '" placeholder="0"></div>'
  ).join("");
}

function readCounts() {
  const counts = {};
  document.querySelectorAll("#denoms input").forEach((i) => { counts[i.dataset.denom] = i.value; });
  return counts;
}

function render() {
  try {
    const r = reconcile({
      opening: $("opening").value, posCash: $("pos").value,
      paidOuts: $("payouts").value || 0, dropped: $("dropped").value || 0,
      counts: readCounts()
    });
    $("counted").textContent = nf(r.counted) + " ج";
    $("expected").textContent = nf(r.expected) + " ج";
    $("variance").textContent = (r.variance > 0 ? "+" : "") + nf(r.variance) + " ج";
    $("variance").className = r.status === "balanced" ? "good" : r.status === "over" ? "over" : "short";
    $("verdict").textContent = statusLabel(r);
    $("err").textContent = "";
    window.__last = r;
  } catch (err) {
    ["counted", "expected", "variance"].forEach((id) => ($(id).textContent = "—"));
    $("verdict").textContent = "";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("export").addEventListener("click", () => {
  if (!window.__last) return;
  const rec = toExportRecord(window.__last, { note: "مطابقة درج نقدية — أداة محلية" });
  const blob = new Blob([JSON.stringify(rec, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "cash-reconciliation.json";
  a.click();
  URL.revokeObjectURL(a.href);
});

buildCountInputs();
["opening", "pos", "payouts", "dropped"].forEach((id) => $(id).addEventListener("input", render));
$("denoms").addEventListener("input", render);
render();

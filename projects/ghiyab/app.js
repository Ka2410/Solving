// غَياب — الواجهة.
import { absence, messageFor } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 });

function render() {
  try {
    const r = absence({
      totalSessions: $("totalSessions").value, attended: $("attended").value,
      remaining: $("remaining").value, minPct: $("minPct").value
    });
    $("pct").textContent = nf.format(r.currentPct) + "٪";
    $("allowed").textContent = r.allowedAbsences + " حصة غياب";
    $("verdict").textContent = r.verdict === "safe" ? "آمن" : r.verdict === "danger" ? "تحت الخطر" : "احذر";
    $("verdict").className = r.verdict === "safe" ? "ok" : r.verdict === "danger" ? "bad" : "warn";
    $("msg").textContent = messageFor(r);
    $("msg").className = "verdict " + (r.verdict === "safe" ? "ok" : r.verdict === "danger" ? "bad" : "warn");
    $("err").textContent = "";
  } catch (err) {
    ["pct", "allowed", "verdict"].forEach((id) => ($(id).textContent = "—"));
    $("msg").textContent = "";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

["totalSessions", "attended", "remaining", "minPct"].forEach((id) => $(id).addEventListener("input", render));
render();

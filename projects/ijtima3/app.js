// اجتماع — الواجهة.
import { meetingCost, hourlyFromMonthly } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 });

function render() {
  try {
    const r = meetingCost({
      attendees: $("attendees").value, minutes: $("minutes").value,
      hourly: $("hourly").value, weekly: $("weekly").value
    });
    $("cost").textContent = nf.format(r.cost);
    $("personHours").textContent = nf.format(r.personHours) + " ساعة";
    $("costYear").textContent = r.costYear === null ? "—" : nf.format(r.costYear);
    $("adv").textContent = r.advisory || "";
    $("adv").className = "verdict " + (r.advisory ? "warn" : "");
    $("err").textContent = "";
  } catch (err) {
    ["cost", "personHours", "costYear"].forEach((id) => ($(id).textContent = "—"));
    $("adv").textContent = "";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
  try {
    $("hr").textContent = "أي ما يعادل " + nf.format(hourlyFromMonthly($("monthly").value)) + " للساعة (12 شهرًا ÷ 2080 ساعة).";
    $("hr").className = "verdict ok";
  } catch (e) { $("hr").textContent = ""; }
}

["attendees", "minutes", "hourly", "weekly", "monthly"].forEach((id) => $(id).addEventListener("input", render));
render();

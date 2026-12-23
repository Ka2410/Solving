// سبرنت — الواجهة.
import { sprintCapacity } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 1 });

function render() {
  try {
    const r = sprintCapacity({
      members: $("members").value, sprintDays: $("sprintDays").value, hoursDay: $("hoursDay").value,
      ptoDays: $("ptoDays").value, ceremoniesHours: $("ceremoniesHours").value, focusPct: $("focusPct").value
    });
    $("hours").textContent = nf.format(r.hours) + " ساعة";
    $("rawHours").textContent = nf.format(r.rawHours) + " ساعة";
    $("ceremonies").textContent = nf.format(r.ceremoniesTotal) + " ساعة";
    $("perMember").textContent = nf.format(r.perMember) + " ساعة";
    $("workDays").textContent = nf.format(r.workDaysPerMember) + " يوم";
    $("adv").textContent = r.advisory || "";
    $("adv").className = "verdict " + (r.advisory ? "warn" : "");
    $("err").textContent = "";
  } catch (err) {
    ["hours", "rawHours", "ceremonies", "perMember", "workDays"].forEach((id) => ($(id).textContent = "—"));
    $("adv").textContent = "";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

["members", "sprintDays", "hoursDay", "ptoDays", "ceremoniesHours", "focusPct"].forEach((id) => $(id).addEventListener("input", render));
render();

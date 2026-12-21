// عطلتي — واجهة عدّاد العطلات.
import { EGYPT_HOLIDAYS_2027, countdown, nextHoliday, weekdayOf } from "./core.js";

const $ = (id) => document.getElementById(id);
const todayISO = new Date().toISOString().slice(0, 10);

function render() {
  try {
    const rows = countdown(EGYPT_HOLIDAYS_2027, todayISO);
    $("out").innerHTML = rows.map((h) =>
      "<tr" + (h.passed ? ' class="passed"' : "") + "><td>" + h.label + "</td><td>" + h.date + "</td><td>" + h.weekday + "</td><td>" +
      (h.passed ? "انتهت" : (h.daysLeft === 0 ? "اليوم" : "بعد " + h.daysLeft + " يومًا")) + "</td></tr>"
    ).join("");
    const next = nextHoliday(EGYPT_HOLIDAYS_2027, todayISO);
    $("next").textContent = next ? "العطلة القادمة: " + next.label + " — " + next.date + " (" + next.weekday + ")" + (next.daysLeft === 0 ? " — اليوم!" : " — بعد " + next.daysLeft + " يومًا") : "لا توجد عطلات قادمة في قائمة 2027.";
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("note").textContent = "التواريخ الدينية متوقعة حتى صدور قرار مجلس الوزراء، وقد تُرحَّل عطلات منتصف الأسبوع رسميًا — حدّث ملف core.js عند صدور القرار.";
$("today").textContent = "اليوم الحسابي: " + todayISO + " (" + weekdayOf(todayISO) + ").";
render();
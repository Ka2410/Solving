// جدولي — واجهة تحويل جدول أسبوعي متكرر إلى ملف تقويم ICS.
import { buildIcs } from "./core.js";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $ = (id) => document.getElementById(id);

const DAY_NAMES = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
let rowCount = 0;

function addRow(initial) {
  rowCount += 1;
  const tr = document.createElement("tr");
  tr.innerHTML =
    '<td><input type="text" class="j-title" maxlength="80" aria-label="اسم الحصة"></td>' +
    '<td><select class="j-day" aria-label="اليوم">' +
    DAY_NAMES.map((n, i) => '<option value="' + i + '">' + n + "</option>").join("") +
    "</select></td>" +
    '<td><input type="time" class="j-start" aria-label="وقت البداية"></td>' +
    '<td><input type="time" class="j-end" aria-label="وقت النهاية"></td>' +
    '<td><input type="text" class="j-loc" maxlength="80" aria-label="المكان"></td>' +
    '<td><button type="button" class="j-del" aria-label="حذف الصف">✕</button></td>';
  tr.querySelector(".j-del").addEventListener("click", () => tr.remove());
  if (initial) {
    tr.querySelector(".j-title").value = initial.title || "";
    tr.querySelector(".j-day").value = String(initial.day);
    tr.querySelector(".j-start").value = initial.start || "";
    tr.querySelector(".j-end").value = initial.end || "";
    tr.querySelector(".j-loc").value = initial.location || "";
  }
  $("rows").appendChild(tr);
}

function collect() {
  return Array.from(document.querySelectorAll("#rows tr")).map((tr) => ({
    title: tr.querySelector(".j-title").value,
    day: Number(tr.querySelector(".j-day").value),
    start: tr.querySelector(".j-start").value,
    end: tr.querySelector(".j-end").value,
    location: tr.querySelector(".j-loc").value,
  }));
}

function show(msg, ok) {
  const el = $("msg");
  el.textContent = msg;
  el.className = ok ? "ok" : "err";
}

$("add").addEventListener("click", () => addRow());
$("make").addEventListener("click", () => {
  try {
    const startDate = $("startDate").value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) throw new RangeError("أدخل تاريخ بدء بصيغة YYYY-MM-DD.");
    const ics = buildIcs({ startDate, events: collect() });
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "jadwali.ics";
    a.click();
    URL.revokeObjectURL(url);
    show("تم توليد الملف وبدأ التنزيل. افتحه في تقويمك للاستيراد.", true);
  } catch (err) {
    show(err.message || "خطأ غير متوقع.", false);
  }
});

addRow({ title: "حصة رياضيات", day: 0, start: "09:00", end: "10:30" });
addRow({ title: "حصة لغة عربية", day: 2, start: "11:00", end: "12:30" });
$("startDate").value = new Date().toISOString().slice(0, 10);

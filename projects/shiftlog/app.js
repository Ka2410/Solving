import { RATE_LABELS, formatPiastres, hourlyRate, logShift, overtimePay, summarizeShifts } from "./core.js";

const $ = id => document.getElementById(id);
const STORAGE_KEY = "shiftlog.shifts.v1";

function show(id, message, kind = "error") {
  const box = $(id);
  box.textContent = message;
  box.className = `form-error ${kind}`;
  box.hidden = !message;
}

function loadShifts() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveShifts(shifts) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(shifts));
  } catch {
    show("shiftError", "تعذر الحفظ في المتصفح.");
  }
}

function settings() {
  return {
    monthlySalary: $("monthlySalary").value,
    workingDaysPerMonth: Number($("workingDays").value),
    hoursPerDay: Number($("hoursPerDay").value),
  };
}

$("rateBtn").addEventListener("click", () => {
  show("rateError", "");
  try {
    const list = $("rates");
    list.replaceChildren();
    for (const [rate, label] of Object.entries(RATE_LABELS)) {
      const pay = overtimePay({ ...settings(), hours: 1, rate });
      const li = document.createElement("li");
      li.className = "flag ok";
      li.textContent = `أجر ساعة ${label}: ${formatPiastres(pay.totalPiastres)} للساعة (أجر الساعة الأساسي ${formatPiastres(pay.basePiastres)})`;
      list.appendChild(li);
    }
  } catch (error) {
    $("rates").replaceChildren();
    show("rateError", error instanceof Error ? error.message : "تعذر الحساب.");
  }
});

$("addShiftBtn").addEventListener("click", () => {
  show("shiftError", "");
  const shifts = loadShifts();
  try {
    const shift = logShift(shifts, {
      date: $("shiftDate").value,
      hours: Number($("shiftHours").value),
      rate: $("shiftRate").value,
      note: $("shiftNote").value,
      ...settings(),
    });
    saveShifts(shifts);
    $("shiftHours").value = "";
    $("shiftNote").value = "";
    render();
    show("shiftError", `سُجلت الوردية بمبلغ ${formatPiastres(shift.totalPiastres)}.`, "ok");
  } catch (error) {
    show("shiftError", error instanceof Error ? error.message : "تعذر التسجيل.");
  }
});

function render() {
  const shifts = loadShifts();
  const summary = summarizeShifts(shifts);
  $("totalBadge").textContent = shifts.length
    ? `الإجمالي: ${formatPiastres(summary.totalPiastres)} عن ${summary.totalHours} ساعة`
    : "لا ورديات بعد";
  $("totalBadge").className = `verdict ${shifts.length ? "ok" : ""}`;
  const list = $("summary");
  list.replaceChildren();
  if (!shifts.length) {
    const li = document.createElement("li");
    li.className = "flag info";
    li.textContent = "سجّل أول وردية إضافية لتظهر الملخصات الشهرية.";
    list.appendChild(li);
    return;
  }
  for (const month of summary.months) {
    const li = document.createElement("li");
    li.className = "flag ok";
    li.textContent = `${month.month}: ${month.shifts} وردية — ${month.hours} ساعة — ${formatPiastres(month.totalPiastres)}`;
    list.appendChild(li);
  }
  const details = document.createElement("li");
  details.className = "flag info";
  details.textContent = shifts.slice(-5).reverse().map(shift => `${shift.date}: ${shift.hours} ساعة ${RATE_LABELS[shift.rate]}`).join(" • ");
  list.appendChild(details);
}

$("wipeBtn").addEventListener("click", () => {
  if (!confirm("سيتم حذف سجل الورديات من هذا المتصفح. متأكد؟")) return;
  localStorage.removeItem(STORAGE_KEY);
  render();
});

render();

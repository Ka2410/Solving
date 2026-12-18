// جوازي — واجهة الرسوم ومتابعة الصلاحية.
import { EGYPT_PASSPORT_2026, SERVICE_LABELS, costFor, expiryInfo, sixMonthCheck, renewalDeadline } from "./core.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 0 }).format(n);
const todayISO = new Date().toISOString().slice(0, 10);

function feeTable() {
  const f = EGYPT_PASSPORT_2026.fees;
  $("out").innerHTML = [
    ["عادي (سبع سنوات)", f.normal],
    ["مستعجل (يومان عمل)", f.urgent],
    ["فوري (بنفس اليوم)", f.instant],
    ["طفل (خمس سنوات، عادي)", f.childNormal],
  ].map(([label, fee]) => "<tr><td>" + label + "</td><td>" + fmt(fee) + " ج</td></tr>").join("");
}

function render() {
  try {
    const expiry = $("expiry").value;
    const travel = $("travel").value;
    if (expiry !== "") {
      const info = expiryInfo(expiry, todayISO);
      $("left").textContent = info.expired
        ? "الجواز منتهي منذ " + fmt(-info.daysLeft) + " يومًا."
        : "متبقٍ " + fmt(info.daysLeft) + " يومًا (" + fmt(info.monthsLeft) + " شهرًا) حتى انتهاء الجواز" + (info.expiringSoon ? " — قارب على الانتهاء خلال سنة، فكّر في التجديد." : ".");
    } else {
      $("left").textContent = "";
    }
    if (expiry !== "" && travel !== "") {
      const check = sixMonthCheck(expiry, travel);
      $("rule").textContent = check.ok
        ? "صالح للسفر: يبقى " + fmt(check.validDaysAfterTravel) + " يومًا من الصلاحية بعد تاريخ السفر (الشرط: 183 يومًا)."
        : "تحذير: يبقى " + fmt(check.validDaysAfterTravel) + " يومًا فقط بعد تاريخ السفر، وهو أقل من 6 أشهر — جدّد الجواز قبل السفر. آخر تاريخ سفر يُقبل بهذا الجواز: " + renewalDeadline(travel === expiry ? travel : travel) + " (حدّد تاريخ سفر جديد لمعرفة آخر تاريخ يجوز به الحجز).";
      if (!check.ok) $("rule").textContent = "تحذير: يبقى " + fmt(check.validDaysAfterTravel) + " يومًا فقط بعد تاريخ السفر، وهو أقل من 6 أشهر — جدّد الجواز قبل السفر.";
    } else {
      $("rule").textContent = "";
    }
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
    $("left").textContent = ""; $("rule").textContent = "";
  }
}

$("todayNote").textContent = "تاريخ اليوم الحسابي: " + todayISO + ". الرسوم قُرنت في 4 ديسمبر 2026 من مصادر نُشرت بين يونيو وأكتوبر 2026 — تأكد من المصدر الرسمي قبل الدفع.";
feeTable();
["expiry", "travel"].forEach((id) => $(id).addEventListener("input", render));
render();
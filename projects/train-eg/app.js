// قطاري — واجهة مقارنة درجات السفر.
import { CAIRO_ALEX_2026, classTable, groupCost, groupSaving } from "./core.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("ar-EG").format(n);

function readClasses() {
  return CAIRO_ALEX_2026.classes.map((c) => ({ ...c, egp: Number($(c.id).value) })).filter((c) => c.egp > 0);
}

function render() {
  try {
    const t = classTable(readClasses());
    $("out").innerHTML = t.sorted.map((c) =>
      "<tr" + (c.id === t.cheapest.id ? ' class="best"' : "") + "><td>" + c.label + "</td><td>" + fmt(c.egp) + " ج</td></tr>"
    ).join("");
    $("range").textContent = "المدى: من " + fmt(t.cheapest.egp) + " ج (" + t.cheapest.label + ") إلى " + fmt(t.dearest.egp) + " ج (" + t.dearest.label + ")";
    const passengers = $("passengers").value;
    if (passengers !== "") {
      const n = Number(passengers);
      $("group").textContent = "تكلفة المجموعة (" + fmt(n) + " مسافر): من " + fmt(groupCost(t.cheapest, n)) + " ج في الأرخص إلى " + fmt(groupCost(t.dearest, n)) + " ج في الأغلى — التوفير: " + fmt(groupSaving(t.dearest, t.cheapest, n).saving) + " ج";
    } else {
      $("group").textContent = "";
    }
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
    $("out").innerHTML = ""; $("range").textContent = ""; $("group").textContent = "";
  }
}

CAIRO_ALEX_2026.classes.forEach((c) => {
  const field = document.createElement("div");
  field.className = "field";
  const label = document.createElement("label");
  label.htmlFor = c.id;
  label.textContent = c.label;
  const input = document.createElement("input");
  input.type = "number"; input.min = "0"; input.step = "any"; input.id = c.id; input.value = c.egp;
  field.append(label, input);
  $("fields").appendChild(field);
});
$("dateNote").textContent = "الأسعار المعبأة من تعريفة 1 يوليو 2026 كما نشرت الصحافة في ديسمبر 2026 لخط القاهرة–الإسكندرية — عدّل أي سعر عند تغيره رسميًا.";
document.addEventListener("input", render);
render();
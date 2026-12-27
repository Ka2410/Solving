import { guidanceFor, effectiveLimitHours, weekSummary } from "./core.js";

const KEY = "shasha.v1";
const $ = (id) => document.getElementById(id);
const DAY_NAMES = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : { age: "3", limit: "", log: ["", "", "", "", "", "", ""] };
    if (!Array.isArray(v.log) || v.log.length !== 7) throw new Error("bad");
    return v;
  } catch { return { age: "3", limit: "", log: ["", "", "", "", "", "", ""] }; }
}
function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* بلا تخزين */ }
}

let state = load();
$("f-age").value = state.age;
$("f-limit").value = state.limit;

function currentLimit() {
  const g = guidanceFor(Number($("f-age").value));
  return effectiveLimitHours(g, g.hours === null ? $("f-limit").value : undefined);
}

function showGuidance() {
  const g = guidanceFor(Number($("f-age").value));
  $("custom-box").hidden = g.hours !== null;
  const limit = currentLimit();
  $("guidance").innerHTML = "";
  const strong = document.createElement("strong");
  strong.textContent = g.label + ": ";
  $("guidance").append(strong, document.createTextNode(g.rule));
  const small = document.createElement("small");
  small.textContent = g.hours === null
    ? "حد اليوم المعتمد هنا: " + limit + " ساعة (حددته أنت)."
    : "حد اليوم المعتمد هنا: " + limit + " ساعة (من التوصية).";
  $("guidance").appendChild(small);
}

// بناء حقول الأسبوع
const weekBox = $("week-inputs");
const inputs = [];
DAY_NAMES.forEach((name, i) => {
  const wrap = document.createElement("div");
  const label = document.createElement("label");
  label.htmlFor = "d-" + i;
  label.textContent = name;
  const input = document.createElement("input");
  input.type = "number";
  input.id = "d-" + i;
  input.min = "0";
  input.max = "1440";
  input.placeholder = "دقائق";
  input.value = state.log[i] || "";
  wrap.append(label, input);
  weekBox.appendChild(wrap);
  inputs.push(input);
});

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  state.age = $("f-age").value;
  state.limit = $("f-limit").value;
  save(state);
  try {
    showGuidance();
  } catch (err) { alert(err.message); }
});

$("week-form").addEventListener("submit", (e) => {
  e.preventDefault();
  try {
    const limit = currentLimit();
    state.log = inputs.map(i => i.value);
    save(state);
    const s = weekSummary(state.log.map(v => v === "" ? null : Number(v)), limit);
    const res = $("week-result");
    res.classList.toggle("over-week", s.overDays > 0);
    if (s.overDays === 0) {
      res.textContent = "لا أيام تجاوز هذا الأسبوع 👌 الإجمالي " + s.totalMin + " دقيقة، والمتوسط " + s.avgMin + " دقيقة/يوم (الحد " + limit + " ساعة).";
    } else {
      res.textContent = "أيام تجاوز: " + s.overDays + " من الأيام المسجلة. الإجمالي " + s.totalMin + " دقيقة، والمتوسط " + s.avgMin + " دقيقة/يوم (الحد " + limit + " ساعة). اتفقا معًا على تعديل يوم أو يومين قبل الشاشة، لا بعدها.";
    }
  } catch (err) { alert(err.message); }
});

$("btn-clear").addEventListener("click", () => {
  if (confirm("مسح الخطة والسجل من هذا المتصفح؟")) {
    state = { age: "3", limit: "", log: ["", "", "", "", "", "", ""] };
    save(state);
    $("f-age").value = "3";
    $("f-limit").value = "";
    inputs.forEach(i => i.value = "");
    showGuidance();
    $("week-result").textContent = "";
  }
});

showGuidance();

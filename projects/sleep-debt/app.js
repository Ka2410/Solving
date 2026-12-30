import { validateNights, sleepSummary, repaymentPlan, formatHours } from "./core.js";

const KEY = "sleep-debt.v1";
const $ = (id) => document.getElementById(id);

function isoOf(d) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function last7() {
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    out.push(isoOf(d));
  }
  return out;
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : {};
    return (v && typeof v === "object" && v.slept && typeof v.slept === "object") ? v : { slept: {} };
  } catch { return { slept: {} }; }
}
function save(slept) {
  try { localStorage.setItem(KEY, JSON.stringify({ slept })); } catch { /* بلا تخزين */ }
}

const saved = load();
const dates = last7();
const nightsBox = $("nights");
const inputs = [];

dates.forEach((date, idx) => {
  const row = document.createElement("div");
  row.className = "night-row";
  const label = document.createElement("label");
  label.htmlFor = "n-" + idx;
  label.textContent = (idx === 6 ? "الليلة الماضية" : "قبل " + (6 - idx) + (idx === 5 ? " ليلة" : " ليالٍ")) + " — " + date;
  const input = document.createElement("input");
  input.type = "number";
  input.id = "n-" + idx;
  input.min = "0";
  input.max = "24";
  input.step = "0.5";
  input.placeholder = "ساعات";
  input.value = saved.slept[date] !== undefined ? String(saved.slept[date]) : "";
  row.append(label, input);
  nightsBox.appendChild(row);
  inputs.push({ date, input });
});

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const slept = {};
  const nights = [];
  for (const { date, input } of inputs) {
    if (input.value.trim() === "") continue;
    slept[date] = input.value;
    nights.push({ date, slept: input.value });
  }
  if (nights.length === 0) { alert("أدخل ساعات نوم ليلة واحدة على الأقل."); return; }
  try {
    validateNights(nights);
    const s = sleepSummary(nights);
    save(slept);
    const res = $("results");
    res.hidden = false;
    const debtEl = $("debt-line");
    debtEl.textContent = s.debt === 0
      ? "لا دين نوم هذا الأسبوع 🎉"
      : "دين النوم: " + formatHours(s.debt);
    const details = $("details");
    details.innerHTML = "";
    const items = [
      "الليالي المسجلة: " + s.count,
      "المجموع: " + formatHours(s.totalSlept) + " مقابل هدف " + formatHours(s.targetTotal),
      "المتوسط الليلي: " + formatHours(s.avg),
      "ليالي أقل من 7 ساعات: " + s.shortNights + " من " + s.count,
    ];
    for (const t of items) {
      const li = document.createElement("li");
      li.textContent = t;
      details.appendChild(li);
    }
    const planEl = $("plan-line");
    if (s.debt > 0) {
      const plan = repaymentPlan(s.debt, 0.5);
      planEl.textContent = "اقتراح تدريجي عام: نم أطول بنصف ساعة كل ليلة لمدة " + plan.nights + " ليلة (سداد إجمالي " + formatHours(plan.totalExtra) + "). وزّعها كما يناسبك، وإن ظل التعب فاستشر مختصًا.";
    } else {
      planEl.textContent = "حافظ على ما تفعل؛ النوم الكافي يدخل في التوصية الصحية إلى 9 ساعات للبالغين.";
    }
    res.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } catch (err) { alert(err.message); }
});

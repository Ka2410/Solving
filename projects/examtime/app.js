import { planInteger } from "./core.js";

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function sectionInputs(i, s = {}) {
  return `<fieldset class="section" data-index="${i}">
    <legend>القسم ${i + 1}</legend>
    <label>اسم القسم <input class="s-name" type="text" maxlength="40" value="${esc(s.name ?? "")}" placeholder="مثال: مقال"></label>
    <label>الدرجات <input class="s-marks" type="number" min="1" max="1000" step="1" value="${esc(s.marks ?? "")}"></label>
    <label>عدد الأسئلة (اختياري) <input class="s-questions" type="number" min="1" max="500" step="1" value="${esc(s.questions ?? "")}" placeholder="= الدرجات"></label>
    <button type="button" class="btn remove-section">حذف القسم</button>
  </fieldset>`;
}

function addSection(s) {
  const wrap = $("sections");
  wrap.insertAdjacentHTML("beforeend", sectionInputs(wrap.children.length, s));
  bindRemovals();
}

function bindRemovals() {
  document.querySelectorAll(".remove-section").forEach((b) => {
    b.onclick = () => b.closest(".section").remove();
  });
}

function readSections() {
  return [...document.querySelectorAll("#sections .section")].map((f) => ({
    name: f.querySelector(".s-name").value,
    marks: f.querySelector(".s-marks").value,
    questions: f.querySelector(".s-questions").value,
  }));
}

function clock(mins) {
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  if (h > 0) return `${h} س و ${m} د`;
  return `${m} دقيقة`;
}

function run() {
  const out = $("out");
  out.hidden = false;
  try {
    const r = planInteger({
      durationMinutes: $("duration").value,
      reserveMinutes: $("reserve").value || 0,
      sections: readSections(),
    });
    const rows = r.sections.map((s) => `
      <tr>
        <td>${esc(s.name)}</td>
        <td>${s.marks}</td>
        <td>${s.questions}</td>
        <td><b>${s.intMinutes}</b> دقيقة</td>
        <td>${s.perQuestionInt} دقيقة/سؤال</td>
      </tr>`).join("");
    out.innerHTML = `
      <div class="verdict">مع ${r.reserve} دقيقة محجوزة للمراجعة، لديك <b>${r.usable}</b> دقيقة صافية لـ ${r.totalMarks} درجة: <b>${r.minutesPerMark} دقيقة لكل درجة</b>. خطتك تستهلك ${r.allocatedInt} دقيقة ${r.leftover > 0 ? `ويبقى ${r.leftover} دقيقة فائض.` : "بالضبط."}</div>
      <table class="plan-table">
        <thead><tr><th>القسم</th><th>الدرجات</th><th>الأسئلة</th><th>الوقت</th><th>السؤال الواحد</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p class="hint-clock">على الساعة: خصص آخر ${clock(r.reserve)} للمراجعة، وابدأ المقال قبل ${clock(Math.max(...r.sections.map((s) => s.intMinutes)))} من نهاية الامتحان.</p>`;
  } catch (err) {
    out.innerHTML = `<div class="verdict error">${esc(err.message)}</div>`;
  }
}

addSection({ name: "اختيار من متعدد", marks: 30, questions: 30 });
addSection({ name: "مقال", marks: 60, questions: 3 });
addSection({ name: "أسئلة قصيرة", marks: 10, questions: 5 });
$("add-section").addEventListener("click", () => addSection({}));
$("plan").addEventListener("click", run);

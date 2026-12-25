// ضربتي — الواجهة.
import { parseTables, drillSession, checkAnswer, summary, stars } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG");

let questions = [];
let index = 0;
let results = [];
let tables = [];

const STAR_TEXT = ["☆☆☆", "★☆☆", "★★☆", "★★★"];

function startQuiz() {
  try {
    tables = parseTables($("tables").value);
    const count = Number($("count").value);
    questions = drillSession(Math.random, { tables, count });
    index = 0;
    results = [];
    $("quiz").hidden = false;
    $("result").hidden = true;
    $("qtotal").textContent = nf.format(count);
    $("feedback").textContent = "";
    $("answer").value = "";
    showQuestion();
    $("answer").focus();
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

function showQuestion() {
  $("qnum").textContent = nf.format(index + 1);
  const q = questions[index];
  $("question").textContent = nf.format(q.table) + " × " + nf.format(q.factor) + " = ؟";
}

$("start").addEventListener("click", startQuiz);

$("submit").addEventListener("click", () => {
  if (index >= questions.length) return;
  const q = questions[index];
  const raw = $("answer").value;
  if (raw === "") { $("feedback").textContent = "اكتب جوابًا أولًا."; $("feedback").className = "verdict bad"; return; }
  const ok = checkAnswer(q, Number(raw));
  results.push({ table: q.table, correct: ok });
  $("feedback").textContent = ok ? "أحسنت! ✔" : "الجواب الصحيح: " + nf.format(q.answer);
  $("feedback").className = "verdict " + (ok ? "ok" : "bad");
  $("answer").value = "";
  index++;
  if (index >= questions.length) finish();
  else showQuestion();
});

$("answer").addEventListener("keydown", (e) => {
  if (e.key === "Enter") $("submit").click();
});

function finish() {
  $("question").textContent = "انتهت الجلسة!";
  const s = summary(results);
  $("result").hidden = false;
  $("r-stars").textContent = STAR_TEXT[s.stars];
  $("r-acc").textContent = nf.format(s.accuracy) + "٪ (" + nf.format(s.correct) + " / " + nf.format(s.total) + ")";
  $("r-weak").textContent = s.weak.length === 0
    ? "لا شيء — كل الجداول المدرَّبة فوق العتبة ✔"
    : s.weak.map((w) => "جدول " + nf.format(w.table) + " (" + nf.format(w.accuracy) + "٪)").join("، ");
}

$("again").addEventListener("click", startQuiz);

$("worksheet").addEventListener("click", () => {
  try {
    tables = parseTables($("tables").value);
    const ws = drillSession(Math.random, { tables, count: 20 });
    const ol = $("ws-list");
    ol.innerHTML = "";
    const answers = [];
    ws.forEach((q, i) => {
      const li = document.createElement("li");
      li.textContent = nf.format(q.table) + " × " + nf.format(q.factor) + " = ______";
      ol.appendChild(li);
      answers.push(nf.format(i + 1) + ") " + nf.format(q.answer));
    });
    $("ws-answers").textContent = "مفتاح الإجابة للمعلم: " + answers.join("  ");
    $("printarea").hidden = false;
    $("err").textContent = "";
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
});

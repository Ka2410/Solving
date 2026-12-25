// نقرتي — الواجهة.
import { pickWords, mulberry32, normalize, roundSummary, compareTyped } from "./core.js";

const $ = (id) => document.getElementById(id);
const BEST = "naqrati.best.v1";
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 1 });

let target = "";
let startAt = null;
let timer = null;
let remaining = 0;

function renderTarget(typed) {
  const el = $("target");
  const t = target;
  const s = normalize(typed);
  let html = "";
  for (let i = 0; i < t.length; i++) {
    const ch = t[i] === " " ? "␣" : t[i];
    if (i < s.length) {
      const cls = s[i] === t[i] ? "done" : "wrong";
      html += i === s.length - 1 ? '<span class="' + cls + ' cursor">' + ch + "</span>" : '<span class="' + cls + '">' + ch + "</span>";
    } else {
      html += i === s.length ? '<span class="cursor">' + ch + "</span>" : "<span>" + ch + "</span>";
    }
  }
  el.innerHTML = html;
}

function newRound() {
  const seedRaw = $("seed").value;
  const seed = seedRaw === "" ? Math.floor(Math.random() * 1e9) : Number(seedRaw);
  try {
    target = pickWords(mulberry32(seed), 60);
  } catch (err) {
    $("result").hidden = false;
    $("r-note").textContent = err.message;
    return;
  }
  startAt = null;
  remaining = Number($("duration").value);
  $("left").textContent = nf.format(remaining) + " ث";
  $("typed").value = "";
  $("result").hidden = true;
  renderTarget("");
  $("typed").focus();
}

function tick() {
  remaining--;
  $("left").textContent = nf.format(Math.max(0, remaining)) + " ث";
  if (remaining <= 0) finish();
}

function live() {
  if (startAt === null) {
    startAt = Date.now();
    timer = setInterval(tick, 1000);
  }
  const typed = $("typed").value;
  renderTarget(typed);
  const elapsed = (Date.now() - startAt) / 1000;
  const cmp = compareTyped(target, typed);
  $("wpm").textContent = nf.format(cmp.typedChars > 0 ? Math.round((cmp.typedChars / 5 / Math.max(elapsed, 1)) * 60 * 10) / 10 : 0);
  $("acc").textContent = cmp.accuracy == null ? "—" : nf.format(cmp.accuracy) + "٪";
}

function loadBest() {
  try { return JSON.parse(localStorage.getItem(BEST)) || null; } catch { return null; }
}

function finish() {
  clearInterval(timer);
  timer = null;
  const typed = $("typed").value;
  const seconds = Number($("duration").value);
  const r = roundSummary(target, typed, seconds);
  $("result").hidden = false;
  $("r-wpm").textContent = nf.format(r.wpm) + " كلمة/دقيقة";
  $("r-acc").textContent = r.accuracy == null ? "—" : nf.format(r.accuracy) + "٪";
  $("r-chars").textContent = nf.format(r.correctChars) + " / " + nf.format(r.typedChars);
  $("r-words").textContent = nf.format(r.correctWords) + " / " + nf.format(r.totalWords);
  const best = loadBest();
  const score = r.wpm * (r.accuracy == null ? 0 : r.accuracy / 100);
  if (!best || score > best.score) {
    try { localStorage.setItem(BEST, JSON.stringify({ score, wpm: r.wpm, accuracy: r.accuracy, at: new Date().toISOString() })); } catch { /* تجاهل */ }
    $("r-note").textContent = "أفضل نتيجة جديدة! 🎉";
    $("r-note").className = "verdict ok";
  } else {
    $("r-note").textContent = "أفضل نتيجة محفوظة: " + nf.format(best.wpm) + " كلمة/دقيقة بدقة " + nf.format(best.accuracy) + "٪.";
    $("r-note").className = "verdict";
  }
  $("best").textContent = "نص الجولة رقم " + ($("seed").value === "" ? "عشوائي" : $("seed").value) + " — أدخل نفس الرقم لإعادة نفس النص ومقارنة النتيجة.";
  $("typed").disabled = true;
  setTimeout(() => { $("typed").disabled = false; }, 400);
}

$("typed").addEventListener("input", live);
$("newround").addEventListener("click", () => {
  if (timer) clearInterval(timer);
  newRound();
});
$("duration").addEventListener("change", () => {
  if (timer) clearInterval(timer);
  newRound();
});

newRound();

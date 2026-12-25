// رضّاع — الواجهة.
import { validateEntry, summarizeDay, expectedWetDiapers, minutesSinceLastFeed, toCSV, dayKey } from "./core.js";

const $ = (id) => document.getElementById(id);
const STORE = "radea.entries.v1";
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 1 });

function load() {
  try { return JSON.parse(localStorage.getItem(STORE)) || []; } catch { return []; }
}
function save(entries) {
  try { localStorage.setItem(STORE, JSON.stringify(entries)); } catch { /* الحصة ممتلئة */ }
}
let entries = load();

const nowLocal = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};
const todayKey = () => nowLocal().slice(0, 10);

function currentDay() { return $("day").value || todayKey(); }

function fmtDuration(min) {
  if (min == null) return "—";
  const h = Math.floor(min / 60), m = min % 60;
  return h > 0 ? nf.format(h) + " س " + nf.format(m) + " د" : nf.format(m) + " د";
}

function renderSummary() {
  const day = currentDay();
  const s = summarizeDay(entries, day);
  $("wet").textContent = nf.format(s.wet);
  $("dirty").textContent = nf.format(s.dirty);
  $("feeds").textContent = nf.format(s.feeds) + " (" + nf.format(s.breast) + " طبيعية / " + nf.format(s.bottle) + " زجاجة)";
  $("ml").textContent = nf.format(s.totalMl) + " مل";
  $("fmin").textContent = nf.format(s.feedMinutes) + " د";
  $("sleep").textContent = fmtDuration(s.sleepMinutes) + " / " + fmtDuration(s.longestSleep);
  $("since").textContent = fmtDuration(minutesSinceLastFeed(entries, nowLocal() + ":00"));
  const verdict = $("wetverdict");
  try {
    const birth = localStorage.getItem(STORE + ".birth");
    if (!birth) { verdict.textContent = ""; return; }
    const exp = expectedWetDiapers(birth, day);
    $("wet").textContent = nf.format(s.wet) + " / المتوقع ≈ " + nf.format(exp);
    if (s.wet >= exp) { verdict.textContent = "الحفاضات المبللة ضمن المتوقع اليوم."; verdict.className = "verdict ok"; }
    else { verdict.textContent = "أقل من المتوقع حتى الآن — راقب واستشر طبيب الأطفال إن استمرت."; verdict.className = "verdict warn"; }
  } catch { verdict.textContent = ""; }
}

function renderLog() {
  const day = currentDay();
  const list = entries.filter((e) => dayKey(e.at) === day).sort((a, b) => a.at.localeCompare(b.at));
  $("empty").hidden = list.length > 0;
  $("log").innerHTML = "";
  for (const e of list) {
    const li = document.createElement("li");
    const desc = e.type === "feed"
      ? "رضاعة " + (e.method === "breast" ? "طبيعية " + nf.format(e.minutes) + " د" : "زجاجة " + nf.format(e.ml) + " مل")
      : e.type === "diaper"
        ? "حفاض " + (e.kind === "wet" ? "مبللة" : e.kind === "dirty" ? "متسخة" : "مبللة ومتسخة")
        : "نوم " + fmtDuration(e.minutes);
    li.innerHTML = "<span>" + e.at.slice(11, 16) + " — " + desc + "</span>";
    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "حذف";
    del.setAttribute("aria-label", "حذف إدخال " + e.at);
    del.addEventListener("click", () => {
      entries = entries.filter((x) => x !== e);
      save(entries); renderSummary(); renderLog();
    });
    li.appendChild(del);
    $("log").appendChild(li);
  }
}

function render() { renderSummary(); renderLog(); }

$("etype").addEventListener("change", () => {
  const t = $("etype").value;
  $("feed-fields").classList.toggle("hidden", t !== "feed");
  $("diaper-fields").classList.toggle("hidden", t !== "diaper");
  $("sleep-fields").classList.toggle("hidden", t !== "sleep");
});
$("method").addEventListener("change", () => {
  $("feedlabel").textContent = $("method").value === "breast" ? "المدة بالدقائق" : "الحجم بالمليلتر";
});

$("add").addEventListener("click", () => {
  try {
    const t = $("etype").value;
    const at = $("at").value || nowLocal();
    let entry;
    if (t === "feed") {
      const method = $("method").value;
      const v = Number($("feedval").value);
      entry = method === "breast" ? { type: "feed", at, method, minutes: v } : { type: "feed", at, method, ml: v };
    } else if (t === "diaper") {
      entry = { type: "diaper", at, kind: $("kind").value };
    } else {
      entry = { type: "sleep", at, minutes: Number($("sleepmin").value) };
    }
    entries.push(validateEntry(entry));
    entries.sort((a, b) => a.at.localeCompare(b.at));
    save(entries);
    $("day").value = at.slice(0, 10);
    $("err").textContent = "";
    render();
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
});

$("day").addEventListener("change", render);

$("export").addEventListener("click", () => {
  const csv = toCSV(entries);
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "radea-log.csv";
  a.click();
  URL.revokeObjectURL(a.href);
});

$("clear").addEventListener("click", () => {
  if (confirm("سيتم حذف كل السجل نهائيًا من هذا المتصفح. هل تريد المتابعة؟")) {
    entries = [];
    save(entries);
    render();
  }
});

$("at").value = nowLocal();
$("day").value = todayKey();
render();

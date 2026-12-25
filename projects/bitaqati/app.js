// بطاقتي — الواجهة.
import { newDeck, parseDeckText, exportDeckText, deckStats, sessionQueue, review, leitnerInterval } from "./core.js";

const $ = (id) => document.getElementById(id);
const STORE = "bitaqati.deck.v1";
const nf = new Intl.NumberFormat("ar-EG");
const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

function load() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORE) || "null");
    return Array.isArray(stored) ? newDeck(stored) : [];
  } catch { return []; }
}
function save(deck) {
  try { localStorage.setItem(STORE, JSON.stringify(deck)); } catch { /* تجاهل */ }
}

let deck = load();
let queue = [];
let current = null;
let revealed = false;

const BOX_NAMES = ["صندوق 1 — يومي", "صندوق 2 — كل يومين", "صندوق 3 — كل 4 أيام", "صندوق 4 — كل 8 أيام", "صندوق 5 — كل 16 يومًا"];

function renderStats() {
  $("stats-panel").hidden = deck.length === 0;
  if (deck.length === 0) return;
  const s = deckStats(deck, todayISO());
  $("st-total").textContent = nf.format(s.total);
  $("st-due").textContent = nf.format(s.due);
  $("st-mastery").textContent = nf.format(s.mastery) + "٪";
  const boxes = $("boxes");
  boxes.replaceChildren();
  s.boxes.forEach((count, i) => {
    const chip = document.createElement("div");
    chip.className = "boxchip";
    chip.dataset.box = String(i + 1);
    chip.append(document.createTextNode(nf.format(count) + " "));
    const label = document.createElement("small");
    label.textContent = BOX_NAMES[i] + " (" + nf.format(leitnerInterval(i + 1)) + " يوم)";
    chip.appendChild(label);
    boxes.appendChild(chip);
  });
}

function renderSession() {
  $("session").hidden = deck.length === 0;
  if (deck.length === 0) return;
  queue = sessionQueue(deck, todayISO(), 20);
  current = queue[0] || null;
  $("queue-info").textContent = current
    ? "متبقٍ في هذه الجلسة: " + nf.format(queue.length) + " بطاقة."
    : "لا شيء مستحق الآن — عد غدًا أو أضف بطاقات جديدة.";
  $("card-front").textContent = current ? current.front : "—";
  $("card-back").hidden = true;
  $("judge").hidden = true;
  $("reveal").hidden = !current;
  revealed = false;
}

$("import").addEventListener("click", () => {
  try {
    deck = parseDeckText($("decktext").value);
    save(deck);
    $("imperr").textContent = "";
    renderStats();
    renderSession();
  } catch (err) {
    $("imperr").textContent = err.message || "تعذّر الاستيراد.";
  }
});

$("export").addEventListener("click", () => {
  if (deck.length === 0) return;
  const blob = new Blob([exportDeckText(deck)], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "bitaqati-deck.txt";
  a.click();
  const url = a.href;
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

$("clear").addEventListener("click", () => {
  if (confirm("سيتم حذف المجموعة والتقدم نهائيًا من هذا المتصفح. متابعة؟")) {
    deck = [];
    save(deck);
    renderStats();
    renderSession();
  }
});

$("reveal").addEventListener("click", () => {
  if (!current) return;
  revealed = true;
  $("card-back").textContent = current.back;
  $("card-back").hidden = false;
  $("judge").hidden = false;
  $("reveal").hidden = true;
});

function judge(known) {
  if (!current || !revealed) return;
  deck = deck.map((c) => (c === current ? review(c, known, todayISO()) : c));
  save(deck);
  renderStats();
  renderSession();
}

$("know").addEventListener("click", () => judge(true));
$("forgot").addEventListener("click", () => judge(false));

renderStats();
renderSession();

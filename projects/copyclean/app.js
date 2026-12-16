import { clean } from "./core.js";

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

const OP_LABELS = {
  stripInvisible: "محارف خفية (bidi/zero-width)",
  unwrapLines: "دمج أسطر مكسورة",
  stripTatweel: "حذف التطويل ـ",
  stripDiacritics: "حذف التشكيل",
  arabicizePunctuation: "ترقيم لاتيني ← عربي",
  convertDigits: "تحويل الأرقام",
  fixSpaces: "تنظيف مسافات",
};

function readOptions() {
  return {
    stripTatweel: $("opt-tatweel").checked,
    stripDiacritics: $("opt-diacritics").checked,
    arabicizePunctuation: $("opt-punct").checked,
    unwrapLines: $("opt-unwrap").checked,
    digits: $("opt-digits").value,
  };
}

function run() {
  const out = $("out");
  const src = $("input").value;
  out.hidden = false;
  if (!src.trim()) {
    out.innerHTML = `<p class="hint" role="status">الصق نصًا أولًا.</p>`;
    return;
  }
  try {
    const r = clean(src, readOptions());
    $("output").value = r.text;
    const chips = r.changes.length
      ? r.changes.map((c) => `<span class="chip">${esc(OP_LABELS[c.op] ?? c.op)}: ${c.count}</span>`).join("")
      : `<span class="chip clean">النص نظيف — لا تغييرات</span>`;
    $("changes").innerHTML = chips;
    $("copy").hidden = false;
    $("copy").dataset.value = r.text;
  } catch (e) {
    out.innerHTML = `<p class="error" role="alert">${esc(e.message)}</p>`;
  }
}

$("run").addEventListener("click", run);
$("copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("copy").dataset.value || ""); $("copy").textContent = "تم النسخ ✓"; }
  catch { $("copy").textContent = "انسخ يدويًا من الصندوق"; }
  setTimeout(() => { $("copy").textContent = "انسخ النتيجة"; }, 1600);
});

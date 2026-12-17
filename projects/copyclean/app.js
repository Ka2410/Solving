import { clean } from "./core.js";

const $ = (id) => document.getElementById(id);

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

function renderChanges(changes) {
  const host = $("changes");
  host.replaceChildren();
  if (!changes.length) {
    const chip = document.createElement("span");
    chip.className = "chip clean";
    chip.textContent = "النص نظيف — لا تغييرات";
    host.append(chip);
    return;
  }
  for (const change of changes) {
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.textContent = `${OP_LABELS[change.op] ?? change.op}: ${change.count}`;
    host.append(chip);
  }
}

function run() {
  const source = $("input").value;
  const error = $("input-error");
  const result = $("out");
  const copy = $("copy");
  $("copy-status").textContent = "";

  if (!source.trim()) {
    error.hidden = false;
    result.hidden = true;
    copy.hidden = true;
    $("output").value = "";
    $("changes").replaceChildren();
    return;
  }

  try {
    const cleaned = clean(source, readOptions());
    $("output").value = cleaned.text;
    renderChanges(cleaned.changes);
    error.hidden = true;
    result.hidden = false;
    copy.hidden = false;
    copy.dataset.value = cleaned.text;
    copy.textContent = "انسخ النتيجة";
  } catch (error) {
    result.hidden = true;
    copy.hidden = true;
    $("copy-status").textContent = `تعذر تنظيف النص: ${error.message}`;
    result.hidden = false;
  }
}

$("run").addEventListener("click", run);
$("input").addEventListener("input", () => {
  if ($("input").value.trim()) $("input-error").hidden = true;
});
$("copy").addEventListener("click", async () => {
  const value = $("copy").dataset.value || "";
  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
    await navigator.clipboard.writeText(value);
    $("copy-status").textContent = "تم نسخ النتيجة.";
  } catch {
    $("output").focus();
    $("output").select();
    $("copy-status").textContent = "تعذر النسخ التلقائي. تم تحديد النص، استخدم Ctrl+C أو أمر النسخ في جهازك.";
  }
});
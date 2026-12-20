// تنقيح — الواجهة.
import { lintArabic, fixArabic, scoreOf, RULES } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = (n) => new Intl.NumberFormat("ar-EG").format(n);

function render() {
  try {
    const text = $("src").value;
    const issues = lintArabic(text);
    $("list").innerHTML = issues.length
      ? issues.map((i) => "<li><strong>" + i.message + "</strong> — " + nf(i.count) + " موضعًا</li>").join("")
      : "<li class=\"clean\">لا مشاكل مكتشفة.</li>";
    const s = scoreOf(issues, text.length);
    $("score").textContent = s.total + " مشكلة في " + nf(text.length) + " حرفًا — التقييم: " + s.grade;
    $("err").textContent = "";
  } catch (err) {
    $("list").innerHTML = "";
    $("score").textContent = "";
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("fix").addEventListener("click", () => {
  try {
    const r = fixArabic($("src").value);
    $("src").value = r.fixed;
    $("applied").textContent = r.applied.length ? "طُبّق: " + r.applied.join("، ") : "لا شيء يحتاج إصلاحًا.";
    render();
  } catch (err) {
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
});

$("copy").addEventListener("click", () => {
  navigator.clipboard?.writeText($("src").value).then(() => {
    $("applied").textContent = "نُسخ النص المصحح إلى الحافظة.";
  }).catch(() => {
    $("applied").textContent = "تعذّر النسخ التلقائي؛ انسخ يدويًا من الصندوق.";
  });
});

$("src").addEventListener("input", () => { $("applied").textContent = ""; render(); });
render();

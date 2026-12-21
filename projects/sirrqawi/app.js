// سِرّقوي — الواجهة.
import { evaluate } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 });

function render() {
  try {
    const r = evaluate($("pw").value);
    $("level").textContent = r.level;
    $("bits").textContent = nf.format(r.entropy) + " بت";
    $("len").textContent = r.length + " / " + r.charset;
    $("pass").textContent = (r.pass8 ? "ناجح" : "راسب") + " / " + (r.pass15 ? "ناجح" : "لا");
    $("bar").style.width = Math.min(100, (r.entropy / 128) * 100) + "%";
    $("issues").innerHTML = r.issues.length
      ? r.issues.map((i) => "<li>" + i + "</li>").join("")
      : "<li>لا أنماط ضعيفة معروفة في هذه الكلمة.</li>";
    $("err").textContent = "";
  } catch (err) {
    ["level", "bits", "len", "pass"].forEach((id) => ($(id).textContent = "—"));
    $("bar").style.width = "0%";
    $("issues").innerHTML = '<li class="note">لا ملاحظات بعد.</li>';
    $("err").textContent = err.message || "خطأ غير متوقع.";
  }
}

$("pw").addEventListener("input", render);
render();

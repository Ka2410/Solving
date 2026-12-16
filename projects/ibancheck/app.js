import { checkIban, formatIban } from "./core.js";

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function row(k, v) {
  return `<div class="kv"><span>${k}</span><code dir="ltr">${esc(v)}</code></div>`;
}

function render(r) {
  if (r.valid) {
    const eg = r.egypt
      ? `<h3>تفكيك البنية المصرية</h3>
         ${row("رمز البنك (4 أرقام)", r.egypt.bankCode)}<p class="sub">${r.egypt.bankName ? "البنك: " + esc(r.egypt.bankName) : "البنك غير موجود في القائمة الجزئية المحلية — راجع قائمة البنك المركزي."}</p>
         ${row("رمز الفرع", r.egypt.branchCode)}
         ${row("رقم الحساب (17 رقمًا)", r.egypt.account)}`
      : "";
    return `<div class="verdict ok">✓ بنية صحيحة ومجموع اختباري مطابق (mod-97)</div>
      ${row("الـ IBAN المنسق", r.pretty)}
      ${row("رمز الدولة", r.country)}
      ${eg}
      <p class="hint">تذكير: صحة البنية لا تعني أن الحساب موجود أو أن الاسم مطابق — تأكد من اسم المستفيد قبل التحويل.</p>`;
  }
  return `<div class="verdict bad">✕ غير صالح</div><ul class="errors">${r.errors.map((e) => `<li>${esc(e)}</li>`).join("")}</ul>
    <p class="hint">صحّح الإدخال وأعد المحاولة. إن كان المبلغ كبيرًا، راجع الرقم مع البنك قبل الإرسال.</p>`;
}

function check() {
  const out = $("out");
  const raw = $("iban").value.trim();
  out.hidden = false;
  if (!raw) {
    out.innerHTML = `<p class="hint" role="status">الصق رقم IBAN أولًا.</p>`;
    return;
  }
  try {
    const r = checkIban(raw);
    out.innerHTML = render(r);
    $("copy").hidden = !r.valid;
    if (r.valid) $("copy").dataset.value = r.iban;
  } catch (e) {
    out.innerHTML = `<p class="error" role="alert">${esc(e.message)}</p>`;
  }
}

$("check").addEventListener("click", check);
$("iban").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); check(); } });
$("copy").addEventListener("click", async () => {
  const v = $("copy").dataset.value || "";
  try { await navigator.clipboard.writeText(v); $("copy").textContent = "تم النسخ ✓"; }
  catch { $("copy").textContent = v; }
  setTimeout(() => { $("copy").textContent = "نسخ مجمعًا"; $("copy").hidden = true; }, 1800);
});

import { arCategory, parseCount, categorySamples, boundaryProbe, renderExample, i18nextSnippet, icuSnippet, compareWithIntl } from "./core.js";

const probeForm = document.getElementById("probeForm");
const probeError = document.getElementById("probeError");
const probeResult = document.getElementById("probeResult");
const catTable = document.getElementById("catTable");
const snippetBox = document.getElementById("snippet");
const copyState = document.createElement("span");
copyState.setAttribute("role", "status");
document.querySelector("#code-title").parentElement.appendChild(copyState);

const CATEGORY_LABELS = { zero: "صفر", one: "واحد", two: "اثنان", few: "قلة", many: "كثرة", other: "أخرى" };

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = String(text ?? "");
  return div.innerHTML;
}

let activeSnippet = "";

function renderProbe(n, noun) {
  const category = arCategory(n);
  const example = renderExample(n, noun);
  let intl = "";
  try {
    if (typeof Intl !== "undefined" && Intl.PluralRules) {
      const cmp = compareWithIntl(n, new Intl.PluralRules("ar-EG"));
      intl = `<span class="samples"><span>Intl.PluralRules("ar-EG"): ${cmp.intl} ${cmp.match ? "✓ متطابق" : "⚠ غير متطابق — راجع القواعد"}</span></span>`;
    }
  } catch {
    intl = "";
  }
  probeResult.innerHTML = `
    <div class="probe-out">
      <p class="cat">الرقم ${n} → الفئة: <b>${CATEGORY_LABELS[category]} (${category})</b></p>
      ${example.text ? `<p>${escapeHtml(example.text)}</p>` : `<p class="hint">${escapeHtml(example.note ?? "")}</p>`}
      ${intl}
    </div>`;
}

function renderTable() {
  const rows = categorySamples().map(t =>
    `<tr><td>${CATEGORY_LABELS[t.category]} (${t.category})</td><td>${t.samples.join("، ")}</td><td>${escapeHtml(t.note)}</td></tr>`
  ).join("");
  const boundary = boundaryProbe().map(p => `<span>${p.n}=${CATEGORY_LABELS[p.category]}</span>`).join(" · ");
  catTable.innerHTML = `
    <table class="cat-table"><thead><tr><th>الفئة</th><th>أرقام نموذجية</th><th>القاعدة</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="hint">تسلسل الحدود 0-120: ${boundary}</p>`;
}

probeForm.addEventListener("submit", (e) => {
  e.preventDefault();
  probeError.hidden = true;
  try {
    const n = parseCount(document.getElementById("count").value);
    renderProbe(n, document.getElementById("noun").value);
  } catch (err) {
    probeError.textContent = err && err.message ? err.message : "إدخال غير صالح.";
    probeError.hidden = false;
    probeResult.innerHTML = "";
  }
});

document.getElementById("copyBtn").addEventListener("click", async () => {
  if (!activeSnippet) return;
  try {
    await navigator.clipboard.writeText(activeSnippet);
    copyState.textContent = "تم النسخ.";
  } catch {
    copyState.textContent = "حدد النص وانسخه يدويًا.";
  }
});

// دليل مقاطع الكود: i18next ثم ICU
let snippetMode = "i18next";
function renderSnippet() {
  activeSnippet = snippetMode === "i18next" ? i18nextSnippet() : icuSnippet();
  snippetBox.textContent = activeSnippet;
}
snippetBox.parentElement.insertBefore((() => {
  const toggle = document.createElement("button");
  toggle.className = "btn ghost";
  toggle.type = "button";
  toggle.textContent = "التبديل إلى ICU";
  toggle.addEventListener("click", () => {
    snippetMode = snippetMode === "i18next" ? "icu" : "i18next";
    toggle.textContent = snippetMode === "i18next" ? "التبديل إلى ICU" : "التبديل إلى i18next";
    renderSnippet();
  });
  return toggle;
})(), snippetBox);

renderTable();
renderSnippet();
renderProbe(11, "ملف");

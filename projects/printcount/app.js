import { imposition, sheetsNeeded, SHEETS } from "./core.js";

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function sheetOptions() {
  return Object.entries(SHEETS)
    .map(([name, [w, h]]) => `<option value="${name}">${name} (${w} × ${h} مم)</option>`)
    .join("");
}

function layoutSvg(r, sheetW, sheetH) {
  const scale = 380 / Math.max(sheetW, sheetH);
  const W = Math.round(sheetW * scale);
  const H = Math.round(sheetH * scale);
  const cellW = r.cellW * scale;
  const cellH = r.cellH * scale;
  const startX = (W - r.cols * cellW) / 2;
  const startY = (H - r.rows * cellH) / 2;
  const rects = [];
  for (let row = 0; row < r.rows; row++) {
    for (let col = 0; col < r.cols; col++) {
      rects.push(`<rect x="${(startX + col * cellW).toFixed(1)}" y="${(startY + row * cellH).toFixed(1)}" width="${cellW.toFixed(1)}" height="${cellH.toFixed(1)}" rx="2" class="piece"/>`);
    }
  }
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="مخطط التقطيع: ${r.cols} أعمدة و ${r.rows} صفوف" class="layout-svg">
    <rect x="0" y="0" width="${W}" height="${H}" class="sheet-bg"/>
    ${rects.join("")}
  </svg>`;
}

function run() {
  const out = $("out");
  out.hidden = false;
  try {
    const preset = $("sheet-preset").value;
    const sheet = preset === "custom"
      ? [$("sheet-w").value, $("sheet-h").value]
      : SHEETS[preset];
    const sheetW = preset === "custom" ? Number($("sheet-w").value) : sheet[0];
    const item = [$("item-w").value, $("item-h").value];
    const r = imposition({
      sheet,
      item,
      bleed: $("bleed").value || 0,
      gutter: $("gutter").value || 0,
      margin: $("margin").value || 0,
    });
    const total = $("total-items").value.trim();
    let sheetsLine = "";
    if (total !== "") {
      const sheets = sheetsNeeded(total, r.count);
      sheetsLine = `<p class="sheets-line">لـ <b>${esc(total)}</b> قطعة تحتاج <b>${sheets}</b> ورقة ${esc(preset === "custom" ? "مخصصة" : preset)} (بمعدل ${r.count} قطعة/ورقة، والباقي في الورقة الأخيرة: ${(total % r.count) === 0 ? r.count : total % r.count} قطعة).</p>`;
    }
    const orient = r.rotated ? "القطعة مدارة 90° على الورقة" : "القطعة بالاتجاه المستقيم";
    out.innerHTML = `
      <div class="verdict">${r.count} قطعة في الورقة — ${esc(orient)}. (المستقيم: ${r.straight.count}، المدار: ${r.rotatedLayout.count} — اختير الأكبر.)</div>
      <div class="result-grid">
        <div>${layoutSvg(r, sheetW, preset === "custom" ? Number($("sheet-h").value) : sheet[1])}</div>
        <ul class="facts">
          <li>المساحة المستغلة: ${r.usableW} × ${r.usableH} مم (بعد الهامش).</li>
          <li>الخانة الواحدة: ${r.cellW} × ${r.cellH} مم (القطعة + سماكة القص).</li>
          <li>الشبكة: ${r.cols} أعمدة × ${r.rows} صفوف.</li>
          <li>بدون أي قطع: ${r.count === 0 ? "القطعة أكبر من المساحة المتاحة — صغّر القطعة أو الهامش." : `كل قطعة تحتل نحو ${r.count ? ((r.cellW * r.cellH) / (sheetW * sheetH) * 100).toFixed(1) : 0}% من الورقة.`}</li>
        </ul>
      </div>
      ${sheetsLine}`;
  } catch (err) {
    out.innerHTML = `<div class="verdict error">${esc(err.message)}</div>`;
  }
}

$("sheet-preset").innerHTML = sheetOptions() + '<option value="custom">مقاس مخصص…</option>';
$("sheet-preset").addEventListener("change", () => {
  $("custom-sheet").hidden = $("sheet-preset").value !== "custom";
});
$("count").addEventListener("click", run);

// بصمة — الواجهة.
import { isJpeg, parseExif, stripExif, jpegSegments } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 6 });
const MAX_FILE_BYTES = 50 * 1024 * 1024;

let currentBytes = null;
let currentName = "photo.jpg";
let currentExif = null;
let previewUrl = null;
let activeReader = null;

function fmtBytes(n) {
  return n < 1024 ? nf.format(n) + " بايت" : nf.format(Math.round(n / 102.4) / 10) + " ك.ب";
}

function addRow(tbody, label, value, danger = false) {
  const row = document.createElement("tr");
  if (danger) row.className = "best";
  const heading = document.createElement("th");
  heading.scope = "row";
  heading.textContent = label;
  const cell = document.createElement("td");
  cell.textContent = String(value);
  row.append(heading, cell);
  tbody.appendChild(row);
}

function showPreview() {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = URL.createObjectURL(new Blob([currentBytes], { type: "image/jpeg" }));
  $("preview").src = previewUrl;
}

function clearPreview() {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = null;
  $("preview").removeAttribute("src");
}

function render() {
  const tbody = $("exif-table");
  if (!currentBytes) return;
  tbody.replaceChildren();
  const segs = jpegSegments(currentBytes);
  let app1 = 0;
  for (const s of segs) if (s.marker === 0xE1) app1++;
  addRow(tbody, "حجم الملف", fmtBytes(currentBytes.length));
  addRow(tbody, "عدد المقاطع حتى بيانات الصورة", nf.format(segs.length));
  addRow(tbody, "مقاطع APP1 (قد تحمل EXIF أو XMP)", nf.format(app1));
  currentExif = parseExif(currentBytes);
  if (!currentExif) {
    addRow(tbody, "بيانات EXIF", "لم يُعثر على بيانات EXIF قابلة للقراءة.");
  } else {
    addRow(tbody, "إحداثيات GPS (الأخطر عند المشاركة)", currentExif.gps ? "خط العرض " + nf.format(currentExif.gps.lat) + " — خط الطول " + nf.format(currentExif.gps.lng) : "لا توجد", !!currentExif.gps);
    addRow(tbody, "وقت التصوير الأصلي", currentExif.dateTimeOriginal || "—");
    addRow(tbody, "الصانع / الموديل", (currentExif.make || "—") + " / " + (currentExif.model || "—"));
    addRow(tbody, "اتجاه الصورة", currentExif.orientation ? nf.format(currentExif.orientation) : "—");
  }
  $("actions").hidden = false;
  const verdict = $("verdict");
  if (!currentExif) { verdict.textContent = "الملف لا يحتوي EXIF — جاهز للمشاركة من ناحية البيانات."; verdict.className = "verdict ok"; }
  else if (currentExif.hasGps) { verdict.textContent = "تحذير: الملف يحتوي إحداثيات موقع دقيقة. امسحها قبل النشر."; verdict.className = "verdict bad"; }
  else { verdict.textContent = "الملف يحتوي EXIF بلا إحداثيات موقع."; verdict.className = "verdict warn"; }
}

$("file").addEventListener("change", () => {
  const f = $("file").files && $("file").files[0];
  if (!f) return;
  if (activeReader) activeReader.abort();
  if (f.size > MAX_FILE_BYTES) {
    currentBytes = null;
    currentExif = null;
    clearPreview();
    $("work").hidden = false;
    $("actions").hidden = true;
    $("exif-table").replaceChildren();
    $("verdict").textContent = "حجم الملف أكبر من الحد المسموح (50 ميجابايت).";
    $("verdict").className = "verdict bad";
    return;
  }
  currentName = f.name;
  const reader = new FileReader();
  activeReader = reader;
  reader.onload = () => {
    if (activeReader !== reader) return;
    activeReader = null;
    const bytes = new Uint8Array(reader.result);
    if (!isJpeg(bytes)) {
      clearPreview();
      currentBytes = null;
      currentExif = null;
      $("work").hidden = false;
      $("exif-table").replaceChildren();
      $("verdict").textContent = "هذه الأداة تعمل مع صور JPEG فقط (صور الكاميرا والهاتف عادة JPEG).";
      $("verdict").className = "verdict bad";
      $("actions").hidden = true;
      return;
    }
    try {
      jpegSegments(bytes);
    } catch {
      currentBytes = null;
      currentExif = null;
      clearPreview();
      $("work").hidden = false;
      $("actions").hidden = true;
      $("exif-table").replaceChildren();
      $("verdict").textContent = "بنية JPEG غير مكتملة أو غير صالحة. جرّب نسخة أخرى من الصورة.";
      $("verdict").className = "verdict bad";
      return;
    }
    currentBytes = bytes;
    showPreview();
    $("work").hidden = false;
    $("verdict").textContent = "";
    try {
      render();
    } catch {
      currentBytes = null;
      currentExif = null;
      clearPreview();
      $("actions").hidden = true;
      $("verdict").textContent = "تعذّرت قراءة بعض بيانات الصورة. المصدر الأصلي لم يتغيّر.";
      $("verdict").className = "verdict bad";
    }
  };
  reader.onerror = () => {
    if (activeReader !== reader) return;
    activeReader = null;
    currentBytes = null;
    currentExif = null;
    clearPreview();
    $("work").hidden = false;
    $("actions").hidden = true;
    $("verdict").textContent = "تعذّرت قراءة الملف. جرّب صورة JPEG أخرى.";
    $("verdict").className = "verdict bad";
  };
  reader.readAsArrayBuffer(f);
});

$("strip").addEventListener("click", () => {
  if (!currentBytes) return;
  currentBytes = stripExif(currentBytes);
  showPreview();
  render();
  const v = $("verdict");
  v.textContent = "تم المسح: أُعيد بناء الملف بلا مقاطع EXIF. نزّل النسخة النظيفة وشاركها.";
  v.className = "verdict ok";
});

$("download").addEventListener("click", () => {
  if (!currentBytes) return;
  const blob = new Blob([currentBytes], { type: "image/jpeg" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = currentName.replace(/\.jpe?g$/i, "") + "-clean.jpg";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

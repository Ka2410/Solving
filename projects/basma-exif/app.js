// بصمة — الواجهة.
import { isJpeg, parseExif, stripExif, jpegSegments } from "./core.js";

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 6 });

let currentBytes = null;
let currentName = "photo.jpg";
let currentExif = null;

function fmtBytes(n) {
  return n < 1024 ? nf.format(n) + " بايت" : nf.format(Math.round(n / 102.4) / 10) + " ك.ب";
}

function rowHTML(label, value, danger) {
  return "<tr" + (danger ? ' class="best"' : "") + "><th scope=\"row\">" + label + "</th><td>" + value + "</td></tr>";
}

function render() {
  const tbody = $("exif-table");
  if (!currentBytes) return;
  const segs = jpegSegments(currentBytes);
  let app1 = 0;
  for (const s of segs) if (s.marker === 0xE1) app1++;
  let rows = rowHTML("حجم الملف", fmtBytes(currentBytes.length));
  rows += rowHTML("عدد المقاطع حتى بيانات الصورة", nf.format(segs.length));
  rows += rowHTML("مقاطع APP1 (تحمل EXIF وXMP)", nf.format(app1));
  currentExif = parseExif(currentBytes);
  if (!currentExif) {
    rows += rowHTML("بيانات EXIF", "لا توجد — الملف نظيف ✔");
  } else {
    rows += rowHTML("إحداثيات GPS (الأخطر عند المشاركة)", currentExif.gps ? "خط العرض " + nf.format(currentExif.gps.lat) + " — خط الطول " + nf.format(currentExif.gps.lng) : "لا توجد", !!currentExif.gps);
    rows += rowHTML("وقت التصوير الأصلي", currentExif.dateTimeOriginal || "—");
    rows += rowHTML("الصانع / الموديل", (currentExif.make || "—") + " / " + (currentExif.model || "—"));
    rows += rowHTML("اتجاه الصورة", currentExif.orientation ? nf.format(currentExif.orientation) : "—");
  }
  $("exif-table").innerHTML = rows;
  $("actions").hidden = false;
  const verdict = $("verdict");
  if (!currentExif) { verdict.textContent = "الملف لا يحتوي EXIF — جاهز للمشاركة من ناحية البيانات."; verdict.className = "verdict ok"; }
  else if (currentExif.hasGps) { verdict.textContent = "تحذير: الملف يحتوي إحداثيات موقع دقيقة. امسحها قبل النشر."; verdict.className = "verdict bad"; }
  else { verdict.textContent = "الملف يحتوي EXIF بلا إحداثيات موقع."; verdict.className = "verdict warn"; }
}

$("file").addEventListener("change", () => {
  const f = $("file").files && $("file").files[0];
  if (!f) return;
  currentName = f.name;
  const reader = new FileReader();
  reader.onload = () => {
    const bytes = new Uint8Array(reader.result);
    if (!isJpeg(bytes)) {
      $("verdict").textContent = "هذه الأداة تعمل مع صور JPEG فقط (صور الكاميرا والهاتف عادة JPEG).";
      $("verdict").className = "verdict bad";
      $("actions").hidden = true;
      return;
    }
    currentBytes = bytes;
    $("preview").src = URL.createObjectURL(new Blob([bytes], { type: "image/jpeg" }));
    $("verdict").textContent = "";
    render();
  };
  reader.readAsArrayBuffer(f);
});

$("strip").addEventListener("click", () => {
  if (!currentBytes) return;
  currentBytes = stripExif(currentBytes);
  $("preview").src = URL.createObjectURL(new Blob([currentBytes], { type: "image/jpeg" }));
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
  URL.revokeObjectURL(a.href);
});

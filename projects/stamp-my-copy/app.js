import { MAX_FILE_BYTES, buildStamp, fitSize, moveRect, rectFromPoints, resizeRect, tilePositions } from "./core.js";

const $ = id => document.getElementById(id);
const canvas = $("canvas");
const ctx = canvas.getContext("2d");
let image = null;
let boxes = [];
let drag = null;

const say = message => { $("status").textContent = message; };
const size = () => ({ width: canvas.width, height: canvas.height });
const stamp = () => buildStamp({ recipient: $("recipient").value, purpose: $("purpose").value, date: $("date").value });

function draw() {
  if (!image) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.filter = $("gray").checked ? "grayscale(1)" : "none";
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  ctx.filter = "none";
  // Some browsers ignore ctx.filter, so convert the pixels directly there.
  if ($("gray").checked && !("filter" in CanvasRenderingContext2D.prototype)) {
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const p = data.data;
    for (let i = 0; i < p.length; i += 4) p[i] = p[i + 1] = p[i + 2] = 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2];
    ctx.putImageData(data, 0, 0);
  }

  const text = stamp();
  if (text) {
    const font = Math.max(14, Math.round(canvas.width / 30));
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(-Math.PI / 7);
    ctx.font = `700 ${font}px system-ui, Tahoma, sans-serif`;
    ctx.textAlign = "center";
    ctx.direction = "rtl";
    ctx.lineWidth = Math.max(2, font / 9);
    const alpha = Number($("strength").value) / 100;
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
    ctx.fillStyle = `rgba(190,20,40,${alpha})`;
    for (const { x, y } of tilePositions(size(), ctx.measureText(text).width, font * 3.4)) {
      ctx.strokeText(text, x, y);
      ctx.fillText(text, x, y);
    }
    ctx.restore();
  }
  // Boxes are drawn last and fully opaque.
  ctx.fillStyle = "#000";
  for (const box of boxes) ctx.fillRect(box.x, box.y, box.w, box.h);
}

function refresh() {
  draw();
  $("download").disabled = !image || !stamp();
  $("undo").disabled = !boxes.length;
  $("hint").textContent = image && !stamp() ? "اكتب اسم الجهة المستلمة عشان تقدر تنزّل." : "";
}

async function load(file) {
  if (!file) return;
  image = null;
  boxes = [];
  $("editor").hidden = true;
  $("download").disabled = true;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return say("اختار صورة JPG أو PNG أو WebP.");
  if (file.size > MAX_FILE_BYTES) return say("الصورة أكبر من 15 ميجا.");
  try {
    image = await createImageBitmap(file);
  } catch {
    return say("مقدرتش أفتح الصورة.");
  }
  Object.assign(canvas, fitSize(image.width, image.height));
  $("editor").hidden = false;
  say("اسحب بصباعك أو الماوس على أي بيانات عايز تغطيها.");
  refresh();
}

function point(event) {
  const box = canvas.getBoundingClientRect();
  return { x: (event.clientX - box.left) * canvas.width / box.width, y: (event.clientY - box.top) * canvas.height / box.height };
}

canvas.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0) return;
  drag = { start: point(event), index: boxes.length };
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener("pointermove", event => {
  if (!drag || !event.isPrimary) return;
  boxes[drag.index] = rectFromPoints(drag.start, point(event), size());
  draw();
});
for (const name of ["pointerup", "pointercancel"]) {
  canvas.addEventListener(name, () => {
    if (!drag) return;
    const box = boxes[drag.index];
    if (box && (box.w < 6 || box.h < 6)) boxes.splice(drag.index, 1);
    drag = null;
    refresh();
  });
}
canvas.addEventListener("keydown", event => {
  const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  if (!arrows[event.key] || !boxes.length) return;
  event.preventDefault();
  const step = Math.max(4, Math.round(canvas.width / 100));
  const [dx, dy] = arrows[event.key].map(v => v * step);
  boxes[boxes.length - 1] = (event.shiftKey ? resizeRect : moveRect)(boxes.at(-1), dx, dy, size());
  refresh();
});

$("add-box").addEventListener("click", () => {
  const w = canvas.width / 3, h = canvas.height / 10;
  boxes.push(rectFromPoints({ x: (canvas.width - w) / 2, y: (canvas.height - h) / 2 }, { x: (canvas.width + w) / 2, y: (canvas.height + h) / 2 }, size()));
  refresh();
  canvas.focus();
});
$("undo").addEventListener("click", () => { boxes.pop(); refresh(); });
$("file").addEventListener("change", event => load(event.target.files[0]));
for (const id of ["recipient", "purpose", "date", "strength", "gray"]) $(id).addEventListener("input", refresh);
$("download").addEventListener("click", () => {
  if (!image || !stamp()) return;
  draw();
  canvas.toBlob(blob => {
    if (!blob) return say("التصدير فشل. جرّب صورة أصغر.");
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), { href: url, download: "stamped-copy.jpg" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    say("اتنزّلت. افتحها وراجعها قبل ما تبعتها، وابعت النسخة دي مش الأصل.");
  }, "image/jpeg", 0.9);
});
$("date").value = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date());

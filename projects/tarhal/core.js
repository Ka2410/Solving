// ترحال (Tarhal) — ترقيم صناديق الانتقال وقائمة الجرد
// الخلفية: استبيانات متكررة (Compare My Move 2025، North American Van Lines) تصف الانتقال أحد أكثر الأحداث إرهاقًا، وفقدان محتويات الصناديق جزء دائم من الشكاوى (اطلاع 2026-12-26)
const MAX_BOXES = 200;

function normalizeBoxInput({ room, contents, fragile }) {
  const r = String(room || '').trim();
  if (!r || r.length > 40) throw new RangeError('الغرفة مطلوبة (40 حرفًا كحد أقصى)');
  const c = String(contents || '').trim();
  if (c.length > 200) throw new RangeError('المحتويات 200 حرف كحد أقصى');
  return { room: r, contents: c, fragile: Boolean(fragile) };
}

function nextId(boxes, room) {
  if (boxes.length + 1 > MAX_BOXES) throw new RangeError('200 صندوق كحد أقصى');
  const count = boxes.filter((b) => b.room === room).length;
  return room + '-' + String(count + 1).padStart(2, '0');
}

function createBox(boxes, input) {
  if (!Array.isArray(boxes)) throw new RangeError('قائمة الصناديق غير صالحة');
  const norm = normalizeBoxInput(input);
  const box = { id: nextId(boxes, norm.room), ...norm, unpacked: false };
  return [...boxes, box];
}

function summary(boxes) {
  if (!Array.isArray(boxes)) throw new RangeError('قائمة الصناديق غير صالحة');
  const byRoom = Object.create(null);
  for (const b of boxes) byRoom[b.room] = (byRoom[b.room] || 0) + 1;
  return {
    total: boxes.length,
    byRoom,
    fragileCount: boxes.filter((b) => b.fragile).length,
    unpackedCount: boxes.filter((b) => !b.unpacked).length,
  };
}

function manifest(boxes) {
  if (!Array.isArray(boxes)) throw new RangeError('قائمة الصناديق غير صالحة');
  return [...boxes].sort((a, b) => a.room.localeCompare(b.room, 'ar') || a.id.localeCompare(b.id));
}

function labelText(box) {
  if (!box || !box.id) throw new RangeError('صندوق غير صالح');
  return box.id + '\n' + box.room + (box.fragile ? '\n⚠ هش — اعلاه' : '') + (box.contents ? '\n' + box.contents : '');
}

function backupBoxes(boxes) {
  return JSON.stringify({ version: 1, boxes }, null, 2);
}
function restoreBoxes(text) {
  if (typeof text !== 'string' || text.length > 1000000) throw new RangeError('ملف النسخة كبير أو غير صالح');
  const data = JSON.parse(text);
  if (!data || data.version !== 1 || !Array.isArray(data.boxes) || data.boxes.length > MAX_BOXES) throw new RangeError('نسخة غير مدعومة');
  let boxes = [];
  for (const entry of data.boxes) {
    if (!entry || typeof entry.room !== 'string' || typeof entry.contents !== 'string' || typeof entry.fragile !== 'boolean' || typeof entry.unpacked !== 'boolean') throw new RangeError('بيانات صندوق غير صالحة');
    boxes = createBox(boxes, entry);
    const box = boxes.at(-1);
    if (box.id !== entry.id) throw new RangeError('رقم صندوق غير متطابق');
    box.unpacked = entry.unpacked;
  }
  return boxes;
}
export { createBox, summary, manifest, labelText, normalizeBoxInput, backupBoxes, restoreBoxes, MAX_BOXES };

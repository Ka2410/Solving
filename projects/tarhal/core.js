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
  const box = { id: nextId(boxes, norm.room), ...norm };
  return [...boxes, box];
}

function summary(boxes) {
  if (!Array.isArray(boxes)) throw new RangeError('قائمة الصناديق غير صالحة');
  const byRoom = {};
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

export { createBox, summary, manifest, labelText, normalizeBoxInput, MAX_BOXES };

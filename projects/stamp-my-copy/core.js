export const MAX_FILE_BYTES = 15 * 1024 * 1024;
export const MAX_EDGE = 2000;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const tidy = value => String(value ?? "").replace(/[\u0000-\u001f\u007f‪-‮⁦-⁩]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);

/** The sentence stamped on the copy. Returns "" until a recipient is given. */
export function buildStamp({ recipient, purpose, date } = {}) {
  const to = tidy(recipient);
  if (!to) return "";
  return [`نسخة لـ ${to} فقط`, tidy(purpose), tidy(date)].filter(Boolean).join(" - ");
}

export function fitSize(width, height, maxEdge = MAX_EDGE) {
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** A box from two drag points, kept inside the image. Whole pixels, rounded outwards. */
export function rectFromPoints(a, b, size) {
  const left = clamp(Math.floor(Math.min(a.x, b.x)), 0, size.width);
  const top = clamp(Math.floor(Math.min(a.y, b.y)), 0, size.height);
  const right = clamp(Math.ceil(Math.max(a.x, b.x)), 0, size.width);
  const bottom = clamp(Math.ceil(Math.max(a.y, b.y)), 0, size.height);
  return { x: left, y: top, w: right - left, h: bottom - top };
}

export function moveRect(rect, dx, dy, size) {
  return { ...rect, x: clamp(rect.x + dx, 0, size.width - rect.w), y: clamp(rect.y + dy, 0, size.height - rect.h) };
}

export function resizeRect(rect, dw, dh, size) {
  return { ...rect, w: clamp(rect.w + dw, 8, size.width - rect.x), h: clamp(rect.h + dh, 8, size.height - rect.y) };
}

/** Centres for repeated stamps covering the image after it is rotated around its middle. */
export function tilePositions(size, textWidth, lineGap) {
  const reach = Math.hypot(size.width, size.height) / 2;
  const stepX = textWidth + lineGap;
  const positions = [];
  let row = 0;
  for (let y = -reach; y <= reach; y += lineGap, row += 1) {
    for (let x = -reach - (row % 2) * stepX / 2; x <= reach + stepX / 2; x += stepX) positions.push({ x, y });
  }
  return positions;
}

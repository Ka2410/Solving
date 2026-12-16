// طبّع — كم قطعة تُطبَع من ورقة؟ حساب التقطيع (N-up) بعدد الأعمدة والصفوف،
// مع تجربة القطعة على اتجاهيها واختيار الأنسب، وحساب عدد الأوراق المطلوبة.

export const SHEETS = Object.freeze({
  "A4": [210, 297],
  "A3": [297, 420],
  "A5": [148, 210],
  "SRA3": [320, 450],
  "B4": [250, 353],
  "Letter": [215.9, 279.4],
  "Tabloid": [279.4, 431.8],
});

function num(v, label, { min, max }) {
  const n = typeof v === "number" ? v : Number(String(v ?? "").trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)));
  if (!Number.isFinite(n) || n < min || n > max) throw new RangeError(`${label} بين ${min} و ${max}.`);
  return n;
}

function gridCount(usableW, usableH, cellW, cellH, gutter) {
  if (cellW <= 0 || cellH <= 0) return { cols: 0, rows: 0, count: 0 };
  // n قطعة بفواصل (n-1): n*(cell+g) - g ≤ usable
  const cols = Math.floor((usableW + gutter) / (cellW + gutter));
  const rows = Math.floor((usableH + gutter) / (cellH + gutter));
  return { cols, rows, count: cols * rows };
}

/**
 * imposition: ورقة [عرض، ارتفاع] مم، قطعة [عرض، ارتفاع] مم،
 * bleed: تمدد القطعة للقص (مم لكل جهة)، gutter: مسافة بين القطع، margin: هامش الورقة.
 * تجربة الاتجاهين (عادي/مدار 90°) واختيار الأكبر.
 */
export function imposition({ sheet, item, bleed = 0, gutter = 0, margin = 0 }) {
  const [sw, sh] = sheet;
  const [iw, ih] = item;
  const sW = num(sw, "عرض الورقة", { min: 50, max: 2000 });
  const sH = num(sh, "طول الورقة", { min: 50, max: 2000 });
  const iW = num(iw, "عرض القطعة", { min: 5, max: 1000 });
  const iH = num(ih, "طول القطعة", { min: 5, max: 1000 });
  const b = num(bleed, "سماكة القص", { min: 0, max: 20 });
  const g = num(gutter, "المسافة بين القطع", { min: 0, max: 50 });
  const m = num(margin, "هامش الورقة", { min: 0, max: 100 });
  const usableW = sW - 2 * m;
  const usableH = sH - 2 * m;
  if (usableW <= 0 || usableH <= 0) throw new RangeError("الهامش أكبر من الورقة.");
  const cellW = iW + 2 * b;
  const cellH = iH + 2 * b;
  const straight = gridCount(usableW, usableH, cellW, cellH, g);
  const rotatedGrid = gridCount(usableW, usableH, cellH, cellW, g);
  const best = rotatedGrid.count > straight.count ? { ...rotatedGrid, rotated: true } : { ...straight, rotated: false };
  return {
    usableW: Math.round(usableW * 10) / 10,
    usableH: Math.round(usableH * 10) / 10,
    cellW, cellH,
    straight: { ...straight, rotated: false },
    rotatedLayout: { ...rotatedGrid, rotated: true },
    ...best,
  };
}

/** عدد الأوراق اللازمة لإجمالي القطع: ceil(total / perSheet). */
export function sheetsNeeded(totalItems, perSheet) {
  const t = num(totalItems, "عدد القطع المطلوب", { min: 1, max: 1000000 });
  const p = num(perSheet, "القطع في الورقة", { min: 1, max: 10000 });
  if (!Number.isInteger(t) || !Number.isInteger(p)) throw new RangeError("الأعداد يجب أن تكون أعدادًا صحيحة.");
  return Math.ceil(t / p);
}

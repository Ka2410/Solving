// بصمة — قراءة ومسح بيانات EXIF داخل ملفات JPEG (معزول تمامًا، يعمل على Uint8Array).
// الخلفية التقنية (اطلاع 2026-12-25):
// - بنية JPEG: تسلسل البداية FFD8، ثم مقاطع 0xFF + علامة + طوله (ب 2 بايت)،
//   وAPP1 (0xE1) يحمل EXIF بعد التوقيع "Exiz\0\0" (فعليًا "Exif\0\0")، وSOS (0xDA) يبدأ البيانات المضغوطة.
// - EXIF داخليًا TIFF: ترتيب بايت II/MM، ثم IFDs: IFD0 (الصانع/الموديل/الاتجاه)،
//   مؤشر ExifIFD (0x8769) لوقت التصوير، ومؤشر GPS (0x8825) لإحداثيات خط العرض والطول.
// - خطر الخصوصية: إحداثيات GPS وتاريخ التصوير ونوع الجهاز تبقى داخل الملف عند مشاركته
//   (Proton — EXIF data in shared photos may compromise your privacy).

const SOI = [0xFF, 0xD8];
const SOS = 0xDA;
const APP1 = 0xE1;
const EXIF_SIG = [0x45, 0x78, 0x69, 0x66, 0x00, 0x00]; // "Exif\0\0"

export function isJpeg(bytes) {
  return bytes instanceof Uint8Array && bytes.length > 3 && bytes[0] === SOI[0] && bytes[1] === SOI[1] && bytes[2] === 0xFF;
}

// مقاطع JPEG حتى SOS (بما فيه موضع بدايته). لا نقرأ البيانات المضغوطة.
export function jpegSegments(bytes) {
  if (!isJpeg(bytes)) throw new RangeError("الملف ليس JPEG صالحًا (يجب أن يبدأ بـ FFD8).");
  const segs = [];
  let i = 2;
  while (i + 2 <= bytes.length) {
    if (bytes[i] !== 0xFF) throw new RangeError("علامة غير صالحة عند " + i);
    const marker = bytes[i + 1];
    if (marker === SOS) { segs.push({ marker, start: i, end: bytes.length }); return segs; }
    if (marker === 0x01 || (marker >= 0xD0 && marker <= 0xD9)) { // علامات مستقلة بلا طول (مثل EOI)
      segs.push({ marker, start: i, end: i + 2 });
      i += 2;
      continue;
    }
    if (i + 4 > bytes.length) throw new RangeError("مقطع ناقص عند " + i);
    const len = (bytes[i + 2] << 8) | bytes[i + 3];
    if (len < 2 || i + 2 + len > bytes.length) throw new RangeError("طول مقطع غير صالح عند " + i);
    segs.push({ marker, start: i, end: i + 2 + len });
    i += 2 + len;
  }
  throw new RangeError("لم يُعثر على بداية بيانات الصورة (SOS).");
}

function matchesSig(bytes, at, sig) {
  for (let k = 0; k < sig.length; k++) if (bytes[at + k] !== sig[k]) return false;
  return true;
}

export function exifSegment(bytes) {
  let segs;
  try { segs = jpegSegments(bytes); } catch { return null; } // ملف بلا بيانات صورة: لا EXIF
  for (const s of segs) {
    if (s.marker === APP1 && matchesSig(bytes, s.start + 4, EXIF_SIG)) return s;
  }
  return null;
}

const TYPE_SIZES = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1 };

// قراءة قيمة وسم TIFF: يعيد قيمة واحدة أو مصفوفة (رشفة/ASCII كسلسلة).
// الملفات غير الموثوقة قد تحمل عددًا هائلًا أو إزاحة خارج الحدود؛
// نقصّ العدّاد بما هو موجود فعلًا في الملف حتى لا تُقرأ بايتات لا نهائية.
function readTag(bytes, t0, entry, endian) {
  // ترتيب البايتات داخل الوسم نفسه يتبع ترتيب ملف TIFF (النوع والعدّاد رقمان 16/32 بت)
  const type = readUint16(bytes, entry + 2, endian);
  const count = readUint32(bytes, entry + 4, endian);
  const unit = TYPE_SIZES[type] || 1;
  const size = unit * count;
  const valOff = size <= 4 ? entry + 8 : t0 + readUint32(bytes, entry + 8, endian);
  const avail = Math.max(0, bytes.length - valOff);
  if (count > Math.floor(avail / unit)) count = Math.floor(avail / unit);
  if (type === 2) {
    let out = "";
    for (let k = 0; k < count - 1 && bytes[valOff + k] !== 0; k++) out += String.fromCharCode(bytes[valOff + k]);
    return out;
  }
  const out = [];
  for (let k = 0; k < count; k++) {
    const off = valOff + k * unit;
    if (type === 1 || type === 7) out.push(bytes[off]);
    else if (type === 3) out.push(readUint16(bytes, off, endian));
    else if (type === 4) out.push(readUint32(bytes, off, endian));
    else if (type === 5) out.push([readUint32(bytes, off, endian), readUint32(bytes, off + 4, endian)]);
  }
  return out;
}

function readUint16(b, off, endian) {
  return endian === "LE" ? b[off] | (b[off + 1] << 8) : (b[off] << 8) | b[off + 1];
}
function readUint32(b, off, endian) {
  if (endian === "LE") return (b[off] | (b[off + 1] << 8) | (b[off + 2] << 16) | (b[off + 3] << 24)) >>> 0;
  return ((b[off] << 24) | (b[off + 1] << 16) | (b[off + 2] << 8) | b[off + 3]) >>> 0;
}

function parseIfd(bytes, t0, ifdOffset, endian) {
  const tags = {};
  if (ifdOffset + 2 > bytes.length) return tags;
  const count = readUint16(bytes, t0 + ifdOffset, endian);
  for (let i = 0; i < count; i++) {
    const entry = t0 + ifdOffset + 2 + i * 12;
    if (entry + 12 > bytes.length) break;
    const tag = readUint16(bytes, entry, endian);
    tags[tag] = readTag(bytes, t0, entry, endian);
  }
  return tags;
}

export function parseExif(bytes) {
  const seg = exifSegment(bytes);
  if (!seg) return null;
  const t0 = seg.start + 4 + EXIF_SIG.length; // بداية رأس TIFF
  const e0 = bytes[t0], e1 = bytes[t0 + 1];
  if (!(e0 === 0x49 && e1 === 0x49) && !(e0 === 0x4D && e1 === 0x4D)) return null;
  const endian = e0 === 0x49 ? "LE" : "BE";
  const ifd0Offset = readUint32(bytes, t0 + 4, endian);
  const ifd0 = parseIfd(bytes, t0, ifd0Offset, endian);

  const result = {
    make: ifd0[0x010F] || null,
    model: ifd0[0x0110] || null,
    orientation: Array.isArray(ifd0[0x0112]) ? ifd0[0x0112][0] : (ifd0[0x0112] ?? null),
    dateTime: ifd0[0x0132] || null,
    dateTimeOriginal: null,
    gps: null,
  };

  const exifPtr = ifd0[0x8769];
  if (exifPtr != null) {
    const exifIfd = parseIfd(bytes, t0, Array.isArray(exifPtr) ? exifPtr[0] : exifPtr, endian);
    if (exifIfd[0x9003]) result.dateTimeOriginal = exifIfd[0x9003];
  }

  const gpsPtr = ifd0[0x8825];
  if (gpsPtr != null) {
    const gps = parseIfd(bytes, t0, Array.isArray(gpsPtr) ? gpsPtr[0] : gpsPtr, endian);
    const latRef = gps[0x0001], lonRef = gps[0x0003];
    const latRaw = gps[0x0002], lonRaw = gps[0x0004];
    if (Array.isArray(latRaw) && Array.isArray(lonRaw) && latRaw.length === 3 && lonRaw.length === 3) {
      const dec = (arr) => arr[0][0] / arr[0][1] + arr[1][0] / (arr[1][1] || 1) / 60 + arr[2][0] / (arr[2][1] || 1) / 3600;
      let lat = dec(latRaw), lng = dec(lonRaw);
      if (latRef && String(latRef).startsWith("S")) lat = -lat;
      if (lonRef && String(lonRef).startsWith("W")) lng = -lng;
      result.gps = { lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6 };
    }
  }
  result.hasGps = result.gps != null;
  return result;
}

// إعادة بناء JPEG بلا مقاطع APP1 التي تحمل EXIF. الصورة نفسها لا تتغير.
export function stripExif(bytes) {
  const segs = jpegSegments(bytes);
  const parts = [];
  parts.push(bytes.slice(0, 2)); // SOI
  for (const s of segs) {
    if (s.marker === APP1 && matchesSig(bytes, s.start + 4, EXIF_SIG)) continue;
    parts.push(bytes.slice(s.start, s.end));
  }
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

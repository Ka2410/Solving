import assert from "node:assert/strict";
import { test } from "node:test";
import { isJpeg, jpegSegments, exifSegment, parseExif, stripExif } from "../core.js";

// مُهندِل JPEG اصطناعي مع EXIF مكتوب بايت-ببايت: IFD0 (الصانع/الموديل/الاتجاه)
// + ExifIFD (وقت التصوير) + GPS IFD (خط العرض والطول)، بدعم الترتيبين LE وMM.
function buildSampleJpeg({ withGps = true, be = false } = {}) {
  const ascii = (s) => [...s].map((c) => c.charCodeAt(0));
  const u16 = (arr, v) => arr.push(...(be ? [(v >> 8) & 255, v & 255] : [v & 255, (v >> 8) & 255]));
  const u32 = (arr, v) => {
    const b = [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];
    arr.push(...(be ? b : b.reverse()));
  };

  const heap = [];
  const ifd0 = [];
  const addAscii = (list, tag, s) => {
    const data = [...ascii(s), 0];
    list.push({ tag, type: 2, count: data.length, data });
  };
  addAscii(ifd0, 0x010F, "TestCam");
  addAscii(ifd0, 0x0110, "Model X");
  ifd0.push({ tag: 0x0112, type: 3, count: 1, inline: 6 });
  const exifIfd = [{ tag: 0x9003, type: 2, count: 20, data: [...ascii("2026:12:25 03:10:00"), 0] }];
  const gpsIfd = withGps ? [
    { tag: 0x0001, type: 2, count: 2, data: [...ascii("N"), 0] },
    { tag: 0x0003, type: 2, count: 2, data: [...ascii("E"), 0] },
    { tag: 0x0002, type: 5, count: 3, rationals: [[30, 1], [2, 1], [2500, 100]] },
    { tag: 0x0004, type: 5, count: 3, rationals: [[31, 1], [14, 1], [345, 10]] },
  ] : [];

  // تخطيط القيم الأكبر من 4 بايت في الكومة، ثم حساب الإزاحات.
  const sizeOf = (e) => (e.type === 2 ? e.count : e.type === 3 ? 2 * e.count : e.type === 4 ? 4 * e.count : e.type === 5 ? 8 * e.count : e.count);
  const layout = (list) => {
    for (const e of list) {
      if (sizeOf(e) > 4) {
        e.heapAt = heap.length;
        if (e.type === 2) heap.push(...e.data);
        else for (const [n, d] of e.rationals) { u32(heap, n); u32(heap, d); }
        while (heap.length % 2) heap.push(0);
      }
    }
  };
  const ifd0Count = ifd0.length + (withGps ? 2 : 1); // + مؤشر ExifIFD (+ مؤشر GPS)
  const ifd0Size = 2 + ifd0Count * 12 + 4;
  const exifSize = 2 + exifIfd.length * 12 + 4;
  const heapStart = 8 + ifd0Size + exifSize
    + (withGps ? 2 + gpsIfd.length * 12 + 4 : 0);
  const base = heapStart;
  layout(ifd0);
  layout(exifIfd);
  layout(gpsIfd);
  // إزاحات IFDs الفرعية هي مواضع هياكلها نفسها، لا مواضع بياناتها في الكومة
  const exifOff = 8 + ifd0Size;
  const gpsOff = exifOff + exifSize;
  for (const list of [ifd0, exifIfd, gpsIfd]) for (const e of list) if (e.heapAt != null) e.off = base + e.heapAt;

  const writeEntry = (tiff, e) => {
    u16(tiff, e.tag); u16(tiff, e.type); u32(tiff, e.count);
    if (e.off != null) { u32(tiff, e.off); return; }
    if (e.type === 2) { const pad = [...e.data]; while (pad.length < 4) pad.push(0); tiff.push(...pad.slice(0, 4)); }
    else if (e.type === 3) { u16(tiff, e.inline); tiff.push(0, 0); } // القيمة يسار-محاذاة دائمًا
    else u32(tiff, 0);
  };
  const writeIfd = (tiff, list, withSubs) => {
    const subs = withSubs ? (withGps ? 2 : 1) : 0;
    u16(tiff, list.length + subs);
    for (const e of list) writeEntry(tiff, e);
    if (withSubs) {
      u16(tiff, 0x8769); u16(tiff, 4); u32(tiff, 1); u32(tiff, exifOff);
      if (withGps) { u16(tiff, 0x8825); u16(tiff, 4); u32(tiff, 1); u32(tiff, gpsOff); }
    }
    u32(tiff, 0); // مؤشر IFD التالي
  };

  const tiff = [];
  tiff.push(...(be ? [0x4D, 0x4D] : [0x49, 0x49]));
  u16(tiff, 42); u32(tiff, 8);
  writeIfd(tiff, ifd0, true);
  writeIfd(tiff, exifIfd, false);
  if (withGps) writeIfd(tiff, gpsIfd, false);
  tiff.push(...heap);

  const app1 = [...ascii("Exif"), 0, 0, ...tiff];
  const out = [0xFF, 0xD8, 0xFF, 0xE1, (app1.length + 2) >> 8 & 255, (app1.length + 2) & 255, ...app1];
  out.push(0xFF, 0xD9); // EOI
  out.push(0xFF, 0xDA, 0x00, 0x08, 0x01, 0x11, 0x00, 0x3F, 0x00, 0xAB, 0xCD); // SOS وبيانات وهمية
  return new Uint8Array(out);
}

test("كشف JPEG وعدم قبول غيره", () => {
  assert.ok(isJpeg(buildSampleJpeg()));
  assert.equal(isJpeg(new Uint8Array([0x89, 0x50, 0x4E, 0x47])), false);
  assert.equal(isJpeg("نص"), false);
});

test("قراءة المقاطع والوصول إلى SOS", () => {
  const segs = jpegSegments(buildSampleJpeg());
  assert.equal(segs[segs.length - 1].marker, 0xDA);
  assert.throws(() => jpegSegments(new Uint8Array([1, 2, 3])), RangeError);
});

test("استخراج مقطع EXIF الحامل للتوقيع فقط", () => {
  const b = buildSampleJpeg();
  const s = exifSegment(b);
  assert.ok(s && s.marker === 0xE1);
  assert.equal(exifSegment(new Uint8Array([0xFF, 0xD8, 0xFF, 0xD9])), null);
});

test("تفسير EXIF: الصانع والموديل والاتجاه ووقت التصوير", () => {
  const exif = parseExif(buildSampleJpeg());
  assert.equal(exif.make, "TestCam");
  assert.equal(exif.model, "Model X");
  assert.equal(exif.orientation, 6);
  assert.equal(exif.dateTimeOriginal, "2026:12:25 03:10:00");
});

test("تفسير GPS: 30°2'25\"N و31°14'34.5\"E", () => {
  const exif = parseExif(buildSampleJpeg());
  assert.equal(exif.hasGps, true);
  assert.ok(Math.abs(exif.gps.lat - 30.040278) < 1e-4, "lat " + exif.gps.lat);
  assert.ok(Math.abs(exif.gps.lng - 31.242917) < 1e-4, "lng " + exif.gps.lng);
});

test("صورة بلا GPS تعطي hasGps=false بلا أخطاء", () => {
  const exif = parseExif(buildSampleJpeg({ withGps: false }));
  assert.equal(exif.hasGps, false);
  assert.equal(exif.gps, null);
  assert.equal(exif.make, "TestCam");
});

test("المسح يزيل EXIF ويحفظ بقية الملف", () => {
  const b = buildSampleJpeg();
  const clean = stripExif(b);
  assert.equal(exifSegment(clean), null);
  assert.equal(parseExif(clean), null);
  assert.ok(clean.length < b.length, "الحجم انخفض");
  const segs = jpegSegments(clean);
  assert.equal(segs[segs.length - 1].marker, 0xDA);
  assert.ok(clean[clean.length - 1] === b[b.length - 1]);
});

test("الترتيب الكبير (MM) يُفسَّر أيضًا", () => {
  const exif = parseExif(buildSampleJpeg({ be: true, withGps: false }));
  assert.equal(exif.make, "TestCam");
  assert.equal(exif.orientation, 6);
});

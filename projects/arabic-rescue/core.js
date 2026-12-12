export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const MAX_FILES = 30;

// Windows-1252 bytes 0x80-0x9F. Written out because some runtimes decode them as Latin-1.
const CP1252_HIGH = "€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008DŽ\u008F\u0090‘’“”•–—˜™š›œ\u009DžŸ";

function reverseMap(charAt) {
  const map = new Map();
  for (let byte = 0; byte < 256; byte += 1) map.set(charAt(byte), byte);
  return map;
}
const to1252 = reverseMap(b => (b >= 0x80 && b <= 0x9f ? CP1252_HIGH[b - 0x80] : String.fromCharCode(b)));
let cp1256Map;
function to1256() {
  if (!cp1256Map) {
    const decoder = new TextDecoder("windows-1256");
    cp1256Map = reverseMap(b => decoder.decode(Uint8Array.of(b)));
  }
  return cp1256Map;
}

function encode(text, map) {
  const out = [];
  for (const char of text) {
    const byte = map.get(char);
    if (byte === undefined) return null;
    out.push(byte);
  }
  return Uint8Array.from(out);
}

function strictUtf8(bytes) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

const count = (text, pattern) => (text.match(pattern) || []).length;

/** Share of letters that are Arabic, from 0 to 1. */
export function arabicShare(text) {
  const letters = count(text, /\p{L}/gu);
  return letters ? count(text, /(?=\p{L})\p{Script=Arabic}/gu) / letters : 0;
}

// Real Arabic words often start with "ال" and end in common letters; wrong decodings rarely do both.
function looksArabic(text) {
  if (arabicShare(text) < 0.3) return false;
  const words = text.match(/\p{Script=Arabic}{2,}/gu) || [];
  if (!words.length) return false;
  const common = words.filter(w => /^(ال|وال|بال|في|من|ما|لا|يا|أن|إن|هذا|هل|مع|عن|على|أنا|كل)/.test(w) || /[ةيهنتا]$/.test(w)).length;
  return common / words.length >= 0.25;
}

export const METHODS = {
  utf8: "الملف UTF-8 وسليم",
  utf16: "تحويل من UTF-16",
  cp1256: "قراءة بترميز عربي ويندوز (Windows-1256)",
  "utf8-as-1252": "إصلاح نص UTF-8 اتقرا غلط كترميز غربي (Ø§Ù„)",
  "1256-as-1252": "إصلاح عربي ويندوز اتقرا غلط كترميز غربي (ÇáÓ)",
  "utf8-as-1256": "إصلاح نص UTF-8 اتقرا غلط كعربي ويندوز (ط§ظ„)",
};

/** Undo one layer of wrong decoding on text that is already a string. */
export function repairText(text, method = "auto") {
  const attempts = {
    "utf8-as-1252": () => {
      const bytes = encode(text, to1252);
      return bytes && strictUtf8(bytes);
    },
    "1256-as-1252": () => {
      const bytes = encode(text, to1252);
      return bytes && new TextDecoder("windows-1256").decode(bytes);
    },
    "utf8-as-1256": () => {
      const bytes = encode(text, to1256());
      return bytes && strictUtf8(bytes);
    },
  };
  if (method !== "auto") {
    const fixed = attempts[method]?.();
    return fixed ? { text: fixed, method, status: "fixed" } : { text, method: null, status: "unsure" };
  }

  const highLatin = count(text, /[À-ÿ]/g);
  const letters = count(text, /\p{L}/gu);
  const signs = {
    "utf8-as-1252": count(text, /[ØÙÚÛ][\u0080-¿Œ-™]/g) >= 2,
    "1256-as-1252": letters > 0 && highLatin / letters >= 0.3 && highLatin >= 3,
    "utf8-as-1256": count(text, /[طظ][\u0080-ÿŒ-™،-ے]/g) >= 3,
  };
  for (const [name, matches] of Object.entries(signs)) {
    if (!matches) continue;
    const fixed = attempts[name]();
    if (fixed && looksArabic(fixed)) return { text: fixed, method: name, status: "fixed" };
  }
  if (text.includes("�") || /\?{4,}/.test(text)) return { text, method: null, status: "lost" };
  if (looksArabic(text)) return { text, method: null, status: "ok" };
  return { text, method: null, status: "unsure" };
}

/** Decode file bytes. method is "auto" or a key of METHODS. */
export function repairBytes(bytes, method = "auto") {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return { text: new TextDecoder("utf-16le").decode(bytes), method: "utf16", status: "fixed" };
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return { text: new TextDecoder("utf-16be").decode(bytes), method: "utf16", status: "fixed" };
  if (bytes.includes(0)) return { text: "", method: null, status: "binary" };

  if (method === "cp1256") return { text: new TextDecoder("windows-1256").decode(bytes), method, status: "fixed" };

  const utf8 = strictUtf8(bytes);
  if (utf8 !== null) {
    const result = repairText(utf8, method === "utf8" ? "auto" : method);
    return result.status === "ok" ? { ...result, method: "utf8" } : result;
  }
  if (method !== "auto") return { text: "", method: null, status: "unsure" };

  const arabic = new TextDecoder("windows-1256").decode(bytes);
  if (looksArabic(arabic)) return { text: arabic, method: "cp1256", status: "fixed" };
  return { text: arabic, method: "cp1256", status: "unsure" };
}

/** UTF-8 output; the BOM helps older TVs and Excel recognise the encoding. */
export function toUtf8(text, withBom = true) {
  const body = new TextEncoder().encode(text.replace(/^﻿/, ""));
  if (!withBom) return body;
  const out = new Uint8Array(body.length + 3);
  out.set([0xef, 0xbb, 0xbf]);
  out.set(body, 3);
  return out;
}

import test from "node:test";
import assert from "node:assert/strict";
import { repairBytes, repairText, toUtf8 } from "../core.js";

// "السلام عليكم، أنا في البيت"
const original = "السلام عليكم، أنا في البيت";
const cp1256 = new TextDecoder("windows-1256");
function encode1256(text) {
  const map = new Map();
  for (let b = 0; b < 256; b += 1) map.set(cp1256.decode(Uint8Array.of(b)), b);
  return Uint8Array.from([...text], c => map.get(c));
}
const latin1 = bytes => Array.from(bytes, b => String.fromCharCode(b)).join("");
const utf8 = text => new TextEncoder().encode(text);
// Windows-1252 view of UTF-8 bytes, written by hand for "السلام"
const garbledUtf8 = "Ø§Ù„Ø³Ù„Ø§Ù…";

test("decodes a Windows-1256 subtitle and keeps timing and line endings", () => {
  const srt = "1\r\n00:00:01,000 --> 00:00:02,500\r\n" + original + "\r\n";
  const result = repairBytes(encode1256(srt));
  assert.equal(result.method, "cp1256");
  assert.equal(result.status, "fixed");
  assert.equal(result.text, srt);
});

test("leaves a good UTF-8 Arabic file unchanged", () => {
  const result = repairBytes(utf8(original));
  assert.equal(result.status, "ok");
  assert.equal(result.text, original);
});

test("repairs UTF-8 that was read as Windows-1252", () => {
  assert.equal(repairText(garbledUtf8).text, "السلام");
});

test("repairs Windows-1256 that was read as Windows-1252", () => {
  const garbled = latin1(encode1256("السلام عليكم انا هنا"));
  const result = repairText(garbled);
  assert.equal(result.method, "1256-as-1252");
  assert.equal(result.text, "السلام عليكم انا هنا");
});

test("repairs UTF-8 that was read as Windows-1256", () => {
  const result = repairText(cp1256.decode(utf8(original)));
  assert.equal(result.method, "utf8-as-1256");
  assert.equal(result.text, original);
});

test("does not rewrite French or English text", () => {
  for (const text of ["Déjà vu, très élégant à côté", "Hello there, how are you?"]) {
    assert.equal(repairText(text).text, text);
    assert.notEqual(repairText(text).status, "fixed");
  }
});

test("a non-Arabic legacy file is reported as unsure", () => {
  const french = Uint8Array.from("Où est la bibliothèque ?", c => c.charCodeAt(0));
  assert.equal(repairBytes(french).status, "unsure");
});

test("reports lost letters and binary files", () => {
  assert.equal(repairText("?????? ????").status, "lost");
  assert.equal(repairBytes(Uint8Array.of(0, 1, 2, 3)).status, "binary");
});

test("handles UTF-16 with a byte order mark", () => {
  const bytes = Uint8Array.from([0xff, 0xfe, 0x27, 0x06, 0x44, 0x06]);
  assert.equal(repairBytes(bytes).text, "ال");
});

test("writes UTF-8 with one optional BOM", () => {
  assert.deepEqual([...toUtf8("﻿a")], [0xef, 0xbb, 0xbf, 0x61]);
  assert.deepEqual([...toUtf8("a", false)], [0x61]);
});

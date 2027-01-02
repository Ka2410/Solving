import test from "node:test";
import assert from "node:assert/strict";
import { inspectFile } from "../core.js";
const ole = Uint8Array.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
const zip = Uint8Array.from([0x50, 0x4b, 0x03, 0x04]);
test("recognizes OLE and ZIP headers without asserting workbook validity", () => {
  assert.equal(inspectFile("old.XLS", 100, ole).detected, "ole");
  assert.equal(inspectFile("new.xlsx", 100, zip).detected, "zip");
});
test("flags container mismatches and unknown headers", () => {
  assert.match(inspectFile("old.xls", 100, zip).notes[0], /لا تطابق/);
  assert.match(inspectFile("new.xlsx", 2, zip.slice(0, 2)).notes[0], /لم تظهر/);
});
test("size limit is optional and uses binary MiB", () => {
  assert.equal(inspectFile("old.xls", 1048576, ole, 1).notes.length, 1);
  assert.match(inspectFile("old.xls", 1048577, ole, 1).notes[1], /يتجاوز/);
});
test("does not claim CSV validation and flags empty or unsupported files", () => {
  assert.match(inspectFile("a.csv", 0, new Uint8Array()).notes[0], /الترميز/);
  assert.match(inspectFile("a.exe", 0, new Uint8Array()).notes[0], /خارج نطاق/);
});
test("rejects invalid metadata and size limits", () => {
  assert.throws(() => inspectFile("a.xls", -1, ole));
  assert.throws(() => inspectFile("a.xls", 1, ole, NaN));
  assert.throws(() => inspectFile("a.xls", 1, new Uint8Array(9)));
});

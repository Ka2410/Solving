import test from "node:test";
import assert from "node:assert/strict";
import { inspectZip, reviewZip } from "../core.mjs";

const enc = new TextEncoder();
const u16 = value => [value & 255, value >>> 8 & 255];
const u32 = value => [value & 255, value >>> 8 & 255, value >>> 16 & 255, value >>> 24 & 255];

function makeZip(items, { comment = "", eocdOverrides = {}, corruptDirectory = false } = {}) {
  const local = [];
  const central = [];
  let localOffset = 0;
  for (const item of items) {
    const name = enc.encode(item.name);
    const flags = item.encrypted ? 1 : 0;
    const compressed = item.compressedSize ?? 0;
    const uncompressed = item.uncompressedSize ?? 0;
    const localHeader = [0x50, 0x4b, 0x03, 0x04, ...u16(20), ...u16(flags), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(compressed), ...u32(uncompressed), ...u16(name.length), ...u16(0), ...name];
    local.push(...localHeader);
    const external = item.symlink ? 0xa0000000 : 0;
    const centralHeader = [0x50, 0x4b, 0x01, 0x02, ...u16(0x0314), ...u16(20), ...u16(flags), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(compressed), ...u32(uncompressed), ...u16(name.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(external), ...u32(localOffset), ...name];
    central.push(...centralHeader);
    localOffset += localHeader.length;
  }
  if (corruptDirectory && central.length >= 4) central[0] = 0;
  const directoryOffset = local.length;
  const endOffset = directoryOffset + central.length;
  const commentBytes = enc.encode(comment);
  const eocd = [0x50, 0x4b, 0x05, 0x06, ...u16(eocdOverrides.disk ?? 0), ...u16(eocdOverrides.directoryDisk ?? 0), ...u16(eocdOverrides.entriesOnDisk ?? items.length), ...u16(eocdOverrides.entryCount ?? items.length), ...u32(eocdOverrides.directorySize ?? central.length), ...u32(eocdOverrides.directoryOffset ?? directoryOffset), ...u16(commentBytes.length), ...commentBytes];
  return new Uint8Array([...local, ...central, ...eocd]);
}

test("reads a normal archive's central-directory filenames and sizes only", () => {
  const zip = makeZip([{ name: "notes/plan.txt", uncompressedSize: 120, compressedSize: 80 }, { name: "photo.jpg", uncompressedSize: 2048, compressedSize: 2048 }], { comment: "sample" });
  const parsed = inspectZip(zip);
  assert.equal(parsed.entries.length, 2);
  assert.deepEqual(parsed.entries.map(entry => entry.name), ["notes/plan.txt", "photo.jpg"]);
  assert.equal(parsed.entries[0].uncompressedSize, 120);
  assert.deepEqual(reviewZip(parsed).totals, { files: 2, directories: 0, findings: 0, high: 0, review: 0, info: 0, encrypted: 0, uncompressedBytes: 2168 });
});

test("flags hidden OS files and paths that resemble credentials or identifiers", () => {
  const archive = inspectZip(makeZip([
    { name: "__MACOSX/._invoice.pdf" },
    { name: ".env.production" },
    { name: "home/sara@example.test/receipt-123456789.pdf" },
    { name: "Thumbs.db" },
  ]));
  const review = reviewZip(archive);
  assert.ok(review.items[0].findings.some(finding => finding.code === "system-file"));
  assert.ok(review.items[1].findings.some(finding => finding.code === "secret-name"));
  assert.ok(review.items[2].findings.some(finding => finding.code === "email-name"));
  assert.ok(review.items[2].findings.some(finding => finding.code === "long-number"));
  assert.ok(review.items[3].findings.some(finding => finding.code === "system-file"));
});

test("flags absolute and parent-traversal paths without extracting them", () => {
  const archive = inspectZip(makeZip([{ name: "../../outside.txt" }, { name: "C:\\Users\\Someone\\file.txt" }, { name: "\\\\server\\share\\file.txt" }]));
  assert.equal(reviewZip(archive).items.filter(item => item.findings.some(finding => finding.code === "unsafe-path")).length, 3);
});

test("marks encrypted entries and never claims their contents were inspected", () => {
  const archive = inspectZip(makeZip([{ name: "locked.dat", encrypted: true }]));
  const review = reviewZip(archive);
  assert.equal(review.totals.encrypted, 1);
  assert.match(review.items[0].findings.find(finding => finding.code === "encrypted").message, /cannot inspect its contents/);
});

test("rejects malformed archives, broken directory records, and multi-part ZIPs", () => {
  assert.throws(() => inspectZip(new Uint8Array(22)), /No valid ZIP directory ending/);
  assert.throws(() => inspectZip(makeZip([{ name: "a.txt" }], { corruptDirectory: true })), /missing or malformed/);
  assert.throws(() => inspectZip(makeZip([{ name: "a.txt" }], { eocdOverrides: { disk: 1 } })), /Multi-part/);
});

test("rejects ZIP64 entry counts, paths outside the central directory, and truncation", () => {
  assert.throws(() => inspectZip(makeZip([], { eocdOverrides: { entryCount: 0xffff, entriesOnDisk: 0xffff } })), /ZIP64/);
  assert.throws(() => inspectZip(makeZip([{ name: "a.txt" }], { eocdOverrides: { directoryOffset: 0xfffffff0 } })), /outside the archive/);
  assert.throws(() => inspectZip(makeZip([{ name: "a.txt" }]).subarray(0, 12)), /too small/);
});

test("finds case-insensitive duplicate paths and suspicious expansion ratios", () => {
  const archive = inspectZip(makeZip([
    { name: "Docs/Report.txt", compressedSize: 1, uncompressedSize: 3000 },
    { name: "docs/report.TXT" },
  ]));
  const review = reviewZip(archive);
  assert.ok(review.items[0].findings.some(finding => finding.code === "compression-ratio"));
  assert.ok(review.items[1].findings.some(finding => finding.code === "duplicate-name"));
});

test("flags symbolic links for manual review", () => {
  const review = reviewZip(inspectZip(makeZip([{ name: "shortcut", symlink: true }])));
  assert.equal(review.items[0].symlink, true);
  assert.ok(review.items[0].findings.some(finding => finding.code === "symlink"));
});

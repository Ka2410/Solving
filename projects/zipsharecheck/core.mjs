const EOCD = 0x06054b50;
const CENTRAL = 0x02014b50;
const MAX_ENTRIES = 20_000;

const readU16 = (view, offset) => {
  if (offset < 0 || offset + 2 > view.byteLength) throw new Error("Archive structure is truncated.");
  return view.getUint16(offset, true);
};
const readU32 = (view, offset) => {
  if (offset < 0 || offset + 4 > view.byteLength) throw new Error("Archive structure is truncated.");
  return view.getUint32(offset, true);
};

/** Read filenames and ZIP metadata only. This function never decompresses entry contents. */
export function inspectZip(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (bytes.byteLength < 22) throw new Error("This file is too small to be a ZIP archive.");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const searchStart = Math.max(0, bytes.byteLength - 65_557);
  let eocd = -1;
  for (let offset = bytes.byteLength - 22; offset >= searchStart; offset--) {
    if (readU32(view, offset) === EOCD) {
      const commentLength = readU16(view, offset + 20);
      if (offset + 22 + commentLength === bytes.byteLength) {
        eocd = offset;
        break;
      }
    }
  }
  if (eocd < 0) throw new Error("No valid ZIP directory ending was found. The file may be damaged or use an unsupported ZIP variant.");

  const diskNumber = readU16(view, eocd + 4);
  const directoryDisk = readU16(view, eocd + 6);
  const entriesOnDisk = readU16(view, eocd + 8);
  const entryCount = readU16(view, eocd + 10);
  const directorySize = readU32(view, eocd + 12);
  const directoryOffset = readU32(view, eocd + 16);
  if (diskNumber !== 0 || directoryDisk !== 0 || entriesOnDisk !== entryCount) {
    throw new Error("Multi-part ZIP archives are not supported.");
  }
  if (entryCount === 0xffff || directorySize === 0xffffffff || directoryOffset === 0xffffffff) {
    throw new Error("ZIP64 archives are not supported yet. Use your archive app to inspect this file.");
  }
  if (entryCount > MAX_ENTRIES) throw new Error(`This archive lists more than ${MAX_ENTRIES.toLocaleString()} items, above the inspection limit.`);
  if (directoryOffset + directorySize > eocd || directoryOffset + directorySize > bytes.byteLength) {
    throw new Error("The ZIP directory points outside the archive.");
  }

  const decoder = new TextDecoder("utf-8", { fatal: false });
  const entries = [];
  const cursorEnd = directoryOffset + directorySize;
  let cursor = directoryOffset;
  for (let index = 0; index < entryCount; index++) {
    if (cursor + 46 > cursorEnd || readU32(view, cursor) !== CENTRAL) {
      throw new Error(`The ZIP directory entry ${index + 1} is missing or malformed.`);
    }
    const flags = readU16(view, cursor + 8);
    const compressedSize = readU32(view, cursor + 20);
    const uncompressedSize = readU32(view, cursor + 24);
    const nameLength = readU16(view, cursor + 28);
    const extraLength = readU16(view, cursor + 30);
    const commentLength = readU16(view, cursor + 32);
    const diskStart = readU16(view, cursor + 34);
    const externalAttributes = readU32(view, cursor + 38);
    const recordEnd = cursor + 46 + nameLength + extraLength + commentLength;
    if (recordEnd > cursorEnd) throw new Error(`The ZIP directory entry ${index + 1} exceeds the directory bounds.`);
    if (diskStart !== 0) throw new Error("Split or multi-disk ZIP entries are not supported.");
    if (compressedSize === 0xffffffff || uncompressedSize === 0xffffffff) {
      throw new Error("ZIP64 entries are not supported yet. Use your archive app to inspect this file.");
    }
    const name = decoder.decode(bytes.subarray(cursor + 46, cursor + 46 + nameLength));
    const mode = externalAttributes >>> 16;
    const unixType = mode & 0xf000;
    entries.push({
      name,
      compressedSize,
      uncompressedSize,
      encrypted: (flags & 1) !== 0,
      symlink: unixType === 0xa000,
      directory: name.endsWith("/") || unixType === 0x4000,
    });
    cursor = recordEnd;
  }
  if (cursor !== cursorEnd) throw new Error("The ZIP directory size does not match its entries.");
  return { entries, byteLength: bytes.byteLength };
}

const basename = name => name.replace(/\\/g, "/").split("/").at(-1) || "";
const findingsFor = entry => {
  const findings = [];
  const normalized = entry.name.replace(/\\/g, "/");
  const base = basename(normalized).toLowerCase();
  if (/^(?:\/|[a-z]:\/)/i.test(normalized) || normalized.split("/").includes("..")) {
    findings.push({ level: "high", code: "unsafe-path", message: "The path is absolute or moves to a parent folder. Do not extract it without trusted software." });
  }
  if (entry.encrypted) findings.push({ level: "review", code: "encrypted", message: "This entry is marked encrypted. The checker cannot inspect its contents." });
  if (entry.symlink) findings.push({ level: "review", code: "symlink", message: "This entry is a symbolic link. Review it before sharing or extracting." });
  if (/^__macosx(?:\/|$)/i.test(normalized) || [".ds_store", "thumbs.db", "desktop.ini", "ehthumbs.db"].includes(base) || /^\._/.test(base)) {
    findings.push({ level: "info", code: "system-file", message: "This looks like operating-system or archive metadata that may not be needed by the recipient." });
  }
  if (normalized.split("/").some(part => part.startsWith(".") && part !== "." && part !== "..")) {
    findings.push({ level: "review", code: "hidden-path", message: "A hidden file or folder is listed in the archive." });
  }
  if (/(^|\/)(?:\.env(?:\.[^/]*)?|id_rsa|id_ed25519|credentials(?:\.[^/]*)?|secrets?(?:\.[^/]*)?|passwords?(?:\.[^/]*)?)(?:$|\/)/i.test(normalized)
      || /\.(?:pem|key|p12|pfx)$/i.test(base)) {
    findings.push({ level: "high", code: "secret-name", message: "The filename resembles a credential, private key, or secrets file. Inspect it and remove it if it was not meant to be shared." });
  }
  if (/(?:^|\/)(?:users|home)\/[^/]+/i.test(normalized)) {
    findings.push({ level: "review", code: "user-path", message: "The path appears to contain a local user-folder name." });
  }
  if (/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(normalized)) {
    findings.push({ level: "review", code: "email-name", message: "An email-like string appears in the path." });
  }
  if (/(?:^|[^\d])\d{9,}(?:$|[^\d])/.test(normalized)) {
    findings.push({ level: "review", code: "long-number", message: "A long number appears in the path; check whether it is an identifier." });
  }
  if (/\.(?:zip|7z|rar|tar|gz|tgz)$/i.test(base)) {
    findings.push({ level: "info", code: "nested-archive", message: "This is another archive. Its contents are not inspected." });
  }
  if (entry.uncompressedSize > 0 && entry.compressedSize === 0) {
    findings.push({ level: "high", code: "size-mismatch", message: "The entry reports data but a zero compressed size." });
  } else if (entry.compressedSize > 0 && entry.uncompressedSize / entry.compressedSize > 1000) {
    findings.push({ level: "review", code: "compression-ratio", message: "The listed size ratio is unusually high. This is a metadata warning, not a malware verdict." });
  }
  return findings;
};

export function reviewZip(archive) {
  const names = new Map();
  const items = archive.entries.map(entry => {
    const key = entry.name.replace(/\\/g, "/").normalize("NFC").toLocaleLowerCase("en-US");
    const duplicate = names.has(key);
    names.set(key, true);
    const findings = findingsFor(entry);
    if (duplicate) findings.push({ level: "review", code: "duplicate-name", message: "Another entry has the same path (ignoring case and slash style)." });
    return { ...entry, findings };
  });
  return {
    items,
    totals: {
      files: items.filter(item => !item.directory).length,
      directories: items.filter(item => item.directory).length,
      findings: items.reduce((sum, item) => sum + item.findings.length, 0),
      high: items.reduce((sum, item) => sum + item.findings.filter(finding => finding.level === "high").length, 0),
      review: items.reduce((sum, item) => sum + item.findings.filter(finding => finding.level === "review").length, 0),
      info: items.reduce((sum, item) => sum + item.findings.filter(finding => finding.level === "info").length, 0),
      encrypted: items.filter(item => item.encrypted).length,
      uncompressedBytes: items.reduce((sum, item) => sum + item.uncompressedSize, 0),
    },
  };
}

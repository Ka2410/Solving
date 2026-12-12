const test = require("node:test");
const assert = require("node:assert/strict");
const {
  createManifest,
  parseManifest,
  verifyManifest,
} = require("../app.js");

function fakeFile(name, contents, relativePath = name) {
  const file = new Blob([contents]);
  Object.defineProperties(file, {
    name: { value: name },
    lastModified: { value: 1 },
    webkitRelativePath: { value: relativePath },
  });
  return file;
}

test("creates a deterministic v2 manifest with relative paths and SHA-256", async () => {
  const files = [fakeFile("b.txt", "world", "docs/b.txt"), fakeFile("a.txt", "hello", "docs/a.txt")];
  const manifest = await createManifest(files);
  assert.equal(manifest.format, "restoreproof-manifest-v2");
  assert.deepEqual(manifest.entries.map((entry) => entry.path), ["docs/a.txt", "docs/b.txt"]);
  assert.equal(manifest.entries[0].sha256, "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824");
  assert.equal(manifest.entries[0].size, 5);
});

test("distinguishes same basenames in different folders", async () => {
  const original = await createManifest([
    fakeFile("config.json", "one", "app-a/config.json"),
    fakeFile("config.json", "two", "app-b/config.json"),
  ]);
  const results = await verifyManifest(original, [
    fakeFile("config.json", "one", "app-a/config.json"),
    fakeFile("config.json", "two", "app-b/config.json"),
  ]);
  assert.deepEqual(results.map((result) => result.status), ["match", "match"]);
});

test("rejects duplicate selected relative paths while creating a manifest", async () => {
  await assert.rejects(
    createManifest([fakeFile("same.txt", "a", "folder/same.txt"), fakeFile("same.txt", "b", "folder/same.txt")]),
    /same relative path/,
  );
});

test("reports missing, tampered, ambiguous and unexpected files", async () => {
  const manifest = {
    format: "restoreproof-manifest-v2",
    algorithm: "SHA-256",
    entries: [
      { path: "missing.txt", size: 1, sha256: "a".repeat(64) },
      { path: "changed.txt", size: 8, sha256: "b".repeat(64) },
      { path: "duplicate.txt", size: 1, sha256: "c".repeat(64) },
    ],
  };
  const results = await verifyManifest(manifest, [
    fakeFile("changed.txt", "different", "changed.txt"),
    fakeFile("duplicate.txt", "x", "duplicate.txt"),
    fakeFile("duplicate.txt", "y", "duplicate.txt"),
    fakeFile("extra.txt", "extra", "extra.txt"),
  ]);
  assert.deepEqual(results.map((result) => result.status), ["missing", "mismatch", "ambiguous", "unexpected"]);
});

test("loads and verifies legacy v1 manifests", async () => {
  const legacy = {
    format: "restoreproof-manifest-v1",
    algorithm: "SHA-256",
    entries: [{ name: "hello.txt", size: 5, sha256: "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824" }],
  };
  assert.equal(parseManifest(JSON.stringify(legacy)).format, legacy.format);
  const results = await verifyManifest(legacy, [fakeFile("hello.txt", "hello")]);
  assert.equal(results[0].status, "match");
});

test("rejects malformed JSON, unsupported formats, invalid hashes and duplicate entries", () => {
  assert.throws(() => parseManifest("{"), /not valid JSON/);
  assert.throws(() => parseManifest(JSON.stringify({ format: "v9", algorithm: "SHA-256", entries: [] })), /Unsupported/);
  assert.throws(() => parseManifest(JSON.stringify({
    format: "restoreproof-manifest-v2",
    algorithm: "SHA-256",
    entries: [{ path: "x", size: 1, sha256: "not-a-hash" }],
  })), /entry 1 is invalid/);
  assert.throws(() => parseManifest(JSON.stringify({
    format: "restoreproof-manifest-v2",
    algorithm: "SHA-256",
    entries: [
      { path: "x", size: 1, sha256: "a".repeat(64) },
      { path: "x", size: 1, sha256: "b".repeat(64) },
    ],
  })), /duplicate path/);
});

test("missing files are reported", async () => {
  const results = await verifyManifest({
    format: "restoreproof-manifest-v2",
    algorithm: "SHA-256",
    entries: [{ path: "lost", size: 1, sha256: "a".repeat(64) }],
  }, []);
  assert.equal(results[0].status, "missing");
});

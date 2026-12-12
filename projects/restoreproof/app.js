const FORMAT_V1 = "restoreproof-manifest-v1";
const FORMAT_V2 = "restoreproof-manifest-v2";
const HASH_PATTERN = /^[a-f0-9]{64}$/i;

function filePath(file) {
  return file.webkitRelativePath || file.name;
}

function compareText(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

async function digestFile(file) {
  if (!globalThis.crypto?.subtle) {
    throw new Error("SHA-256 is unavailable. Open RestoreProof in a modern browser over HTTPS or localhost.");
  }
  const hash = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function createManifest(files) {
  const selected = [...files];
  const paths = selected.map(filePath);
  if (paths.some((path) => typeof path !== "string" || !path.trim())) {
    throw new Error("Every selected file must have a usable relative path.");
  }
  if (new Set(paths).size !== paths.length) {
    throw new Error("Two selected files have the same relative path. Select one unambiguous folder or separate the files.");
  }

  const entries = [];
  for (const file of selected.sort((a, b) => compareText(filePath(a), filePath(b)))) {
    entries.push({
      path: filePath(file),
      name: file.name,
      size: file.size,
      lastModified: file.lastModified,
      sha256: await digestFile(file),
    });
  }

  return {
    format: FORMAT_V2,
    createdAt: new Date().toISOString(),
    algorithm: "SHA-256",
    entries,
  };
}

function validateManifest(manifest) {
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
    throw new Error("Manifest must be a JSON object.");
  }
  if (![FORMAT_V1, FORMAT_V2].includes(manifest.format)) {
    throw new Error("Unsupported manifest format.");
  }
  if (manifest.algorithm !== "SHA-256" || !Array.isArray(manifest.entries)) {
    throw new Error("Manifest algorithm or entries are invalid.");
  }

  const seen = new Set();
  for (const [index, entry] of manifest.entries.entries()) {
    const path = manifest.format === FORMAT_V1 ? entry?.name : entry?.path;
    if (
      !entry ||
      typeof path !== "string" ||
      !path.trim() ||
      !Number.isSafeInteger(entry.size) ||
      entry.size < 0 ||
      typeof entry.sha256 !== "string" ||
      !HASH_PATTERN.test(entry.sha256)
    ) {
      throw new Error(`Manifest entry ${index + 1} is invalid.`);
    }
    if (seen.has(path)) {
      throw new Error(`Manifest contains a duplicate path: ${path}`);
    }
    seen.add(path);
  }
  return manifest;
}

function parseManifest(source) {
  let parsed;
  try {
    parsed = JSON.parse(source);
  } catch {
    throw new Error("The selected manifest is not valid JSON.");
  }
  return validateManifest(parsed);
}

async function verifyManifest(manifest, files) {
  validateManifest(manifest);
  const selectedByPath = new Map();
  for (const file of files) {
    const path = filePath(file);
    const matches = selectedByPath.get(path) || [];
    matches.push(file);
    selectedByPath.set(path, matches);
  }

  const expectedPaths = new Set();
  const results = [];
  for (const entry of manifest.entries) {
    const path = manifest.format === FORMAT_V1 ? entry.name : entry.path;
    expectedPaths.add(path);
    const matches = selectedByPath.get(path) || [];
    if (matches.length === 0) {
      results.push({ path, status: "missing" });
      continue;
    }
    if (matches.length > 1) {
      results.push({ path, status: "ambiguous" });
      continue;
    }
    const file = matches[0];
    const actual = await digestFile(file);
    results.push({
      path,
      status: actual === entry.sha256 && file.size === entry.size ? "match" : "mismatch",
    });
  }

  for (const path of selectedByPath.keys()) {
    if (!expectedPaths.has(path)) results.push({ path, status: "unexpected" });
  }
  return results;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { digestFile, createManifest, validateManifest, parseManifest, verifyManifest };
}

if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  let manifest = null;
  const pretty = (value) => JSON.stringify(value, null, 2);
  const selectedFiles = () => [...$("files").files, ...$("folder").files];

  function showError(error) {
    $("output").textContent = error instanceof Error ? error.message : String(error);
  }

  function showResults(results) {
    const counts = Object.fromEntries(
      ["match", "mismatch", "missing", "ambiguous", "unexpected"].map((status) => [
        status,
        results.filter((result) => result.status === status).length,
      ]),
    );
    $("output").textContent = pretty({ results, summary: counts });
  }

  $("create").addEventListener("click", async () => {
    try {
      const files = selectedFiles();
      if (!files.length) throw new Error("Select files or a folder first.");
      manifest = await createManifest(files);
      $("output").textContent = pretty(manifest);
      $("export").disabled = false;
    } catch (error) {
      showError(error);
    }
  });

  $("verify").addEventListener("click", async () => {
    try {
      if (!manifest) throw new Error("Create or import a manifest first.");
      const files = selectedFiles();
      if (!files.length) throw new Error("Select files or a folder to verify.");
      showResults(await verifyManifest(manifest, files));
    } catch (error) {
      showError(error);
    }
  });

  $("manifest-file").addEventListener("change", async (event) => {
    try {
      const file = event.target.files[0];
      if (!file) return;
      manifest = parseManifest(await file.text());
      $("output").textContent = pretty({ message: "Manifest loaded.", entries: manifest.entries.length });
      $("export").disabled = false;
    } catch (error) {
      manifest = null;
      $("export").disabled = true;
      showError(error);
    }
  });

  $("export").addEventListener("click", () => {
    if (!manifest) return;
    const url = URL.createObjectURL(new Blob([pretty(manifest)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "restoreproof-manifest.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

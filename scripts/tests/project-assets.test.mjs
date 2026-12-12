import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const projectsRoot = path.join(root, "projects");
const assetPattern = /(?:src|href)=[\"']([^\"']+)[\"']/g;
const assetExtensions = new Set([".js", ".mjs", ".css", ".png", ".jpg", ".jpeg", ".svg", ".webp", ".ico", ".woff", ".woff2"]);

test("every local script, stylesheet, and media asset referenced by project HTML exists", async () => {
  const projects = (await readdir(projectsRoot, { withFileTypes: true }))
    .filter(entry => entry.isDirectory()).map(entry => entry.name);
  const missing = [];
  for (const project of projects) {
    const base = path.join(projectsRoot, project);
    const html = await readFile(path.join(base, "index.html"), "utf8");
    for (const match of html.matchAll(assetPattern)) {
      const reference = match[1].split(/[?#]/, 1)[0];
      if (!reference || /^(?:https?:|\/\/|data:|mailto:|tel:|#)/i.test(reference)) continue;
      const extension = path.extname(reference).toLowerCase();
      if (!assetExtensions.has(extension)) continue;
      const target = path.resolve(base, reference);
      if (!target.startsWith(base + path.sep)) {
        missing.push(project + ": asset escapes project folder: " + reference);
        continue;
      }
      try {
        const info = await stat(target);
        if (!info.isFile()) missing.push(project + ": asset is not a file: " + reference);
      } catch {
        missing.push(project + ": missing asset: " + reference);
      }
    }
  }
  assert.deepEqual(missing, [], missing.join("\n"));
});

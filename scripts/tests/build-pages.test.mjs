import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const builder = fileURLToPath(new URL("../build-pages.mjs", import.meta.url));

test("builds a gallery from deployable project folders and escapes README content", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "solving-gallery-"));
  try {
    const alpha = path.join(root, "projects", "alpha");
    const ignored = path.join(root, "projects", "draft-only");
    await mkdir(alpha, { recursive: true });
    await mkdir(ignored, { recursive: true });
    await writeFile(path.join(alpha, "index.html"), "<h1>App</h1>");
    await writeFile(path.join(alpha, "README.md"), "# <script>alert(1)</script>\n\nA [safe](https://example.com) tool & helper.");
    await writeFile(path.join(ignored, "README.md"), "# Not deployable");
    const result = spawnSync(process.execPath, [builder], { cwd: root, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Built 1 projects: alpha/);
    const html = await readFile(path.join(root, "dist", "index.html"), "utf8");
    assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
    assert.match(html, /A safe tool &amp; helper/);
    assert.doesNotMatch(html, /Not deployable/);
    assert.equal(await readFile(path.join(root, "dist", "projects", "alpha", "index.html"), "utf8"), "<h1>App</h1>");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("fails clearly when no project contains an index.html", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "solving-empty-gallery-"));
  try {
    await mkdir(path.join(root, "projects"), { recursive: true });
    const result = spawnSync(process.execPath, [builder], { cwd: root, encoding: "utf8" });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /No deployable project folders/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

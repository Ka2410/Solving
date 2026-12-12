import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const projectsRoot = path.join(root, "projects");

test("every project page includes accessible document metadata and external assets", async () => {
  const projects = (await readdir(projectsRoot, { withFileTypes: true }))
    .filter(entry => entry.isDirectory()).map(entry => entry.name);
  for (const project of projects) {
    const html = await readFile(path.join(projectsRoot, project, "index.html"), "utf8");
    assert.match(html, /<html[^>]+lang=["'][^"']+["']/i, project + " must declare its document language.");
    assert.match(html, /<meta[^>]+name=["']viewport["']/i, project + " must define a responsive viewport.");
    assert.match(html, /<meta[^>]+name=["']description["']/i, project + " must provide a description.");
    assert.match(html, /<title>[^<]+<\/title>/i, project + " must have a descriptive title.");
    assert.match(html, /<h1\b/i, project + " must have a primary heading.");
    assert.doesNotMatch(html, /<style\b/i, project + " should keep styles in local stylesheets.");
    const scripts = html.match(/<script[^>]*>/gi) || [];
    assert.ok(scripts.every(tag => /\bsrc\s*=/i.test(tag)), project + " must not use inline scripts.");
    const images = html.match(/<img[^>]*>/gi) || [];
    assert.ok(images.every(tag => /\balt\s*=/i.test(tag)), project + " images must include alt text.");
  }
});

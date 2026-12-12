import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const projectsRoot = path.join(root, "projects");

test("every project has a distinct title, useful description, and crawlable HTML content", async () => {
  const projects = (await readdir(projectsRoot, { withFileTypes: true })).filter(entry => entry.isDirectory());
  const titles = new Map();
  const descriptions = new Map();
  for (const project of projects) {
    const html = await readFile(path.join(projectsRoot, project.name, "index.html"), "utf8");
    const title = html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim();
    const description = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)?.[1]?.trim();
    assert.ok(title && title.length <= 90, `${project.name} needs a concise HTML title.`);
    assert.ok(description && description.length >= 35 && description.length <= 260, `${project.name} needs a useful meta description.`);
    assert.match(html, /<h1\b[^>]*>[\s\S]*?<\/h1>/i, `${project.name} needs a readable main heading.`);
    assert.ok(!titles.has(title), `Duplicate title: ${title} (${titles.get(title)} and ${project.name}).`);
    assert.ok(!descriptions.has(description), `Duplicate meta description: ${descriptions.get(description)} and ${project.name}.`);
    titles.set(title, project.name);
    descriptions.set(description, project.name);
  }
});

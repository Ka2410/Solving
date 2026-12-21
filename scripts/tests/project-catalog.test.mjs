import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { categoryDescriptions, categoryGroups, categoryIcons } from "../project-catalog.mjs";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const projectsRoot = path.join(repositoryRoot, "projects");

test("every deployable project has one intentional gallery category", async () => {
  const projects = (await readdir(projectsRoot, { withFileTypes: true }))
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name);
  const deployable = [];
  for (const project of projects) {
    try {
      await readFile(path.join(projectsRoot, project, "index.html"), "utf8");
      deployable.push(project);
    } catch {}
  }
  const listed = Object.entries(categoryGroups).flatMap(([category, slugs]) => {
    assert.ok(categoryIcons[category], `Missing icon for ${category}`);
    assert.ok(categoryDescriptions[category], `Missing description for ${category}`);
    return slugs.map(slug => [slug, category]);
  });
  const counts = new Map();
  for (const [slug] of listed) counts.set(slug, (counts.get(slug) || 0) + 1);
  assert.deepEqual(
    deployable.filter(slug => counts.get(slug) !== 1).sort(),
    [],
    "Every deployable project must appear in exactly one category.",
  );
  assert.deepEqual(
    listed.map(([slug]) => slug).filter(slug => !deployable.includes(slug)).sort(),
    [],
    "Categories must not contain stale project names.",
  );
});

test("README gallery lists every deployable project with art and live/source links", async () => {
  const projects = (await readdir(projectsRoot, { withFileTypes: true }))
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name);
  const deployable = [];
  for (const project of projects) {
    try {
      await readFile(path.join(projectsRoot, project, "index.html"), "utf8");
      deployable.push(project);
    } catch {}
  }
  const readme = await readFile(path.join(repositoryRoot, "README.md"), "utf8");
  for (const slug of deployable) {
    assert.ok(readme.includes(`projects/${slug}/`), `README is missing source link for ${slug}`);
    assert.ok(readme.includes(`/projects/${slug}/`), `README is missing live link for ${slug}`);
    assert.ok(readme.includes(`/assets/project-art/${slug}.svg`), `README is missing artwork for ${slug}`);
  }
  assert.match(readme, new RegExp(`${deployable.length} deployable web apps`));
});

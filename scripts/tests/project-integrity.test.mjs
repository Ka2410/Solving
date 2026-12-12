import test from "node:test";
import assert from "node:assert/strict";
import { access, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const projectsRoot = path.join(repositoryRoot, "projects");

test("every project has a runnable entry point, documentation, license and tests", async () => {
  const projects = (await readdir(projectsRoot, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  assert.ok(projects.length > 0, "The projects directory should not be empty.");

  for (const project of projects) {
    const base = path.join(projectsRoot, project);
    await access(path.join(base, "index.html"));
    await access(path.join(base, "README.md"));
    await access(path.join(base, "LICENSE"));
    const tests = await readdir(path.join(base, "tests"));
    assert.ok(
      tests.some((file) => file.endsWith(".test.js")),
      project + " must include at least one .test.js file.",
    );
  }
});

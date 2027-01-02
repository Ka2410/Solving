import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const builder = fileURLToPath(new URL("../build-pages.mjs", import.meta.url));

test("prefers a project's original artwork over the generated fallback", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "solving-art-"));
  try {
    const project = path.join(root, "projects", "alpha");
    const art = path.join(root, "assets", "project-art");
    await mkdir(project, { recursive: true });
    await mkdir(art, { recursive: true });
    await writeFile(path.join(project, "index.html"), "<h1>Alpha</h1>");
    await writeFile(path.join(project, "README.md"), "# Alpha\n\nA local test tool.");
    const original = '<svg xmlns="http://www.w3.org/2000/svg"><title>Original alpha art</title></svg>';
    await writeFile(path.join(art, "alpha.svg"), original);
    const result = spawnSync(process.execPath, [builder], { cwd: root, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(await readFile(path.join(root, "dist", "assets", "project-art", "alpha.svg"), "utf8"), original);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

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
    assert.match(html, /<select id="category"/);
    assert.match(html, /data-category-group="Everyday life"/);
    assert.match(html, /assets\/project-art\/alpha\.svg/);
    const projectArt = await readFile(path.join(root, "dist", "assets", "project-art", "alpha.svg"), "utf8");
    assert.match(projectArt, /product illustration/);
    assert.match(projectArt, /hsl\(/i);
    assert.match(html, /Built to solve|Research together/);
    assert.match(html, /prefers-reduced-motion/);
    assert.match(html, /theme-color" content="#090c11"/);
    assert.doesNotMatch(html, /#ff6a00|#631b10/i);
    assert.match(html, /<link rel="canonical" href="https:\/\/ka2410\.github\.io\/Solving\/">/);
    assert.doesNotMatch(html, /Not deployable/);
    assert.equal(await readFile(path.join(root, "dist", "projects", "alpha", "index.html"), "utf8"), "<h1>App</h1>");
    assert.match(await readFile(path.join(root, "dist", "docs", "AGENT_PLAYBOOK.md"), "utf8"), /AI agent product lab playbook/);
    assert.match(await readFile(path.join(root, "dist", "RESEARCH_AND_IDEAS.md"), "utf8"), /Higher-reach product shortlist/);
    assert.match(await readFile(path.join(root, "dist", "AI_COMPETITOR_AGENT.md"), "utf8"), /Daily AI Product Competition/);
    assert.match(await readFile(path.join(root, "dist", "robots.txt"), "utf8"), /Sitemap: https:\/\/ka2410\.github\.io\/Solving\/sitemap\.xml/);
    const sitemap = await readFile(path.join(root, "dist", "sitemap.xml"), "utf8");
    assert.match(sitemap, /https:\/\/ka2410\.github\.io\/Solving\/projects\/alpha\//);
    const collectionData = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.equal(collectionData.mainEntity.numberOfItems, 1);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("adds the shared, reduced-motion-aware project theme to real app pages", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "solving-theme-build-"));
  try {
    const app = path.join(root, "projects", "claimflow");
    await mkdir(app, { recursive: true });
    await writeFile(path.join(app, "index.html"), "<!doctype html><html><head><title>Claims</title></head><body class=\"app\"><main><h1>Claims</h1></main></body></html>");
    await writeFile(path.join(app, "README.md"), "# ClaimFlow\n\nOrganize a warranty request.");
    const result = spawnSync(process.execPath, [builder], { cwd: root, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    const built = await readFile(path.join(root, "dist", "projects", "claimflow", "index.html"), "utf8");
    assert.match(built, /href="\.\.\/\.\.\/assets\/solving-ui\.css"/);
    assert.match(built, /<body class="app" data-solving-project="claimflow">/);
    assert.match(built, /<link rel="canonical" href="https:\/\/ka2410\.github\.io\/Solving\/projects\/claimflow\//);
    assert.match(built, /<meta property="og:description" content="Organize a warranty request\."/);
    assert.match(built, /<meta property="og:image" content="https:\/\/ka2410\.github\.io\/Solving\/assets\/project-art\/claimflow\.svg"/);
    assert.match(built, /<meta name="twitter:card" content="summary_large_image"/);
    assert.match(built, /<meta name="twitter:title" content="Claims"/);
    assert.match(built, /<meta name="twitter:description" content="Organize a warranty request\."/);
    assert.match(built, /<meta name="twitter:image" content="https:\/\/ka2410\.github\.io\/Solving\/assets\/project-art\/claimflow\.svg"/);
    const appData = JSON.parse(built.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.equal(appData.name, "Claims");
    assert.equal(appData.url, "https://ka2410.github.io/Solving/projects/claimflow/");
    const themes = await readFile(path.join(root, "dist", "assets", "project-themes.css"), "utf8");
    assert.match(themes, /data-solving-project="claimflow"/);
    assert.ok((await readFile(path.join(root, "dist", "assets", "solving-social.svg"), "utf8")).includes("Open-source products built around real problems."));
    assert.ok((await readFile(path.join(root, "dist", "assets", "project-art", "claimflow.svg"), "utf8")).includes("ClaimFlow"));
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

test("Pages deploy watches every gallery source asset and copied agent prompt", async () => {
  const workflow = await readFile(new URL("../../.github/workflows/deploy-cleansheet.yml", import.meta.url), "utf8");
  assert.match(workflow, /^      - "assets\/\*\*"$/m);
  assert.match(workflow, /^      - "AI_COMPETITOR_AGENT\.md"$/m);
  assert.match(workflow, /^      - "scripts\/\*\*"$/m);
});

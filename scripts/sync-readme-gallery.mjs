import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { categoryDescriptions, categoryFor, categoryGroups, describeProject } from "./project-catalog.mjs";
import { updateProjectCountLink } from "./readme-gallery-count.mjs";

const root = process.cwd();
const projectsRoot = path.join(root, "projects");
const siteUrl = "https://ka2410.github.io/Solving";
const esc = value => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);

const folders = (await readdir(projectsRoot, { withFileTypes: true }))
  .filter(entry => entry.isDirectory())
  .sort((left, right) => left.name.localeCompare(right.name));
const projects = [];
for (const folder of folders) {
  const projectRoot = path.join(projectsRoot, folder.name);
  const files = await readdir(projectRoot);
  if (!files.includes("index.html")) continue;
  const readme = await readFile(path.join(projectRoot, "README.md"), "utf8").catch(() => "");
  const title = readme.match(/^#\s+(.+)$/m)?.[1]?.trim() || folder.name;
  projects.push({
    slug: folder.name,
    title,
    description: describeProject(readme, folder.name),
    category: categoryFor(folder.name),
  });
}

const sections = Object.keys(categoryGroups).map(category => {
  const entries = projects.filter(project => project.category === category);
  if (!entries.length) return "";
  const cells = entries.map(project => {
    const slug = encodeURIComponent(project.slug);
    const illustration = `${siteUrl}/assets/project-art/${slug}.svg`;
    const demo = `${siteUrl}/projects/${slug}/`;
    return `<td width="50%" valign="top"><a href="${demo}"><img src="${illustration}" alt="Illustration for ${esc(project.title)}" width="100%"></a><h3><a href="projects/${slug}/">${esc(project.title)}</a></h3><p>${esc(project.description)}</p><p><a href="${demo}">Open live app ↗</a> · <a href="projects/${slug}/">Source and details</a></p></td>`;
  });
  const rows = [];
  for (let index = 0; index < cells.length; index += 2) {
    const row = cells.slice(index, index + 2);
    if (row.length === 1) row.push('<td width="50%"></td>');
    rows.push(`<tr>${row.join("\n")}</tr>`);
  }
  return `### ${category} · ${entries.length}\n\n<p>${esc(categoryDescriptions[category])}</p>\n\n<table>\n${rows.join("\n")}\n</table>`;
}).filter(Boolean).join("\n\n");

const readmePath = path.join(root, "README.md");
const readme = await readFile(readmePath, "utf8");
const sectionStart = readme.indexOf("## The complete project gallery");
const nextSection = readme.indexOf("\n## The product loop", sectionStart);
if (sectionStart < 0 || nextSection < 0) throw new Error("README gallery section markers were not found.");
const gallery = [
  "## The complete project gallery",
  "",
  `Every one of the ${projects.length} deployable projects is listed below with an illustration, a plain-language description, and links to its live app and source.`,
  "",
  sections,
  "",
].join("\n");
const updated = updateProjectCountLink(
  (readme.slice(0, sectionStart) + gallery + readme.slice(nextSection + 1))
    .replace(/\b\d+ deployable web apps\b/, `${projects.length} deployable web apps`),
  projects.length,
);
await writeFile(readmePath, updated, "utf8");
console.log(`Updated README gallery with ${projects.length} projects across ${Object.keys(categoryGroups).filter(category => projects.some(project => project.category === category)).length} categories.`);

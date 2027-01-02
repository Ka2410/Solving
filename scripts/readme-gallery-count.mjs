export function updateProjectCountLink(readme, projectCount) {
  if (typeof readme !== "string" || !Number.isSafeInteger(projectCount) || projectCount < 0) {
    throw new TypeError("A README string and a non-negative integer project count are required.");
  }
  const matches = readme.match(/\bBrowse all \d+ products\b/g) ?? [];
  if (matches.length !== 1) {
    throw new Error(`Expected exactly one project-count link, found ${matches.length}.`);
  }
  return readme.replace(/\bBrowse all \d+ products\b/, `Browse all ${projectCount} products`);
}

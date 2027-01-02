import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { categoryDescriptions, categoryFor, categoryIcons, describeProject } from "./project-catalog.mjs";

const root = process.cwd();
const projectsRoot = path.join(root, "projects");
const out = path.join(root, "dist");
const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sharedAssets = path.join(repositoryRoot, "assets");
const siteUrl = "https://ka2410.github.io/Solving";
const esc = value => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);
const themeHue = slug => [...slug].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 360, 17);
const decodeHtml = value => String(value).replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const jsonForHtml = value => JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
const projectIcons = {
  accessmap: "♿", accidentpack: "🚗", "arabic-rescue": "ع", bankstep: "🏦", basketlog: "🧺",
  billsplit: "÷", bugpack: "🐞", buildingfund: "🏢", "chat-evidence": "💬", chequebook: "🧾",
  claimflow: "🛠️", cleansheet: "🧹", commitsmith: "✍️", contrastlab: "◐", cronpilot: "⏱️",
  "csv-sentinel": "🛡️", dataport: "⇄", "date-label-guide": "🗓️", envdoctor: "🧪", envshield: "🔐",
  fixdesk: "🔧", goldscale: "⚖️", handover: "🤝", hassalty: "📦", "iou-receipt": "🧾",
  "json-lens": "{ }", launchcheck: "🚀", meterproof: "⚡", networktrail: "📶", "old-rent": "🏠",
  opsrunbook: "📋", packvalue: "⚖️", policydiff: "⇄", qafla: "🧮", queryguard: "🔍",
  quotekit: "🧾", "real-installment": "💳", "receiptvault-lite": "🔒", restoreproof: "♻️",
  schemasentry: "🛡️", shiftlog: "🕒", shoppilot: "🏪", "stamp-my-copy": "🖼️", subsync: "🎞️",
  tableforge: "▦", textdiff: "⇄", tokenlens: "🔑", trustcheck: "🧭", uploadready: "🖼️",
  zipsharecheck: "🗜️",
};
await rm(out, { recursive: true, force: true });
await mkdir(path.join(out, "projects"), { recursive: true });
await mkdir(path.join(out, "assets"), { recursive: true });
await mkdir(path.join(out, "assets", "project-art"), { recursive: true });
await mkdir(path.join(out, "docs"), { recursive: true });
await cp(path.join(sharedAssets, "solving-ui.css"), path.join(out, "assets", "solving-ui.css"));
for (const name of ["utility-core.js", "utility-kit.js", "utility-kit.css"]) {
  await cp(path.join(sharedAssets, name), path.join(out, "assets", name));
}
await cp(path.join(sharedAssets, "solving-social.svg"), path.join(out, "assets", "solving-social.svg"));
await cp(path.join(sharedAssets, "solving-gallery-art.svg"), path.join(out, "assets", "solving-gallery-art.svg"));
await cp(path.join(repositoryRoot, "docs", "AGENT_PLAYBOOK.md"), path.join(out, "docs", "AGENT_PLAYBOOK.md"));
await cp(path.join(repositoryRoot, "RESEARCH_AND_IDEAS.md"), path.join(out, "RESEARCH_AND_IDEAS.md"));
await cp(path.join(repositoryRoot, "AI_COMPETITOR_AGENT.md"), path.join(out, "AI_COMPETITOR_AGENT.md"));

const dirs = (await readdir(projectsRoot, { withFileTypes: true }))
  .filter(entry => entry.isDirectory())
  .sort((left, right) => left.name.localeCompare(right.name));
const projects = [];
for (const dir of dirs) {
  const source = path.join(projectsRoot, dir.name);
  const files = await readdir(source);
  if (!files.includes("index.html")) continue;

  const readme = await readFile(path.join(source, "README.md"), "utf8").catch(() => "");
  const title = readme.match(/^#\s+(.+)$/m)?.[1]?.trim() || dir.name;
  const desc = describeProject(readme, dir.name);
  await cp(source, path.join(out, "projects", dir.name), { recursive: true });

  const htmlPath = path.join(out, "projects", dir.name, "index.html");
  let appHtml = await readFile(htmlPath, "utf8");
  if (/<head\b/i.test(appHtml) && /<\/head>/i.test(appHtml)) {
    const title = decodeHtml(appHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() || titleFromReadme(readme, dir.name));
    const description = decodeHtml(appHtml.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i)?.[1]
      || appHtml.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i)?.[1]
      || desc);
    const canonical = `${siteUrl}/projects/${encodeURIComponent(dir.name)}/`;
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: title,
      description,
      url: canonical,
      applicationCategory: "UtilitiesApplication",
      browserRequirements: "Requires a modern web browser.",
      isAccessibleForFree: true,
    };
    const headTags = [
      `<link rel="canonical" href="${esc(canonical)}">`,
      `<meta property="og:type" content="website">`,
      `<meta property="og:title" content="${esc(title)}">`,
      `<meta property="og:description" content="${esc(description)}">`,
      `<meta property="og:url" content="${esc(canonical)}">`,
      `<meta property="og:image" content="${esc(`${siteUrl}/assets/project-art/${encodeURIComponent(dir.name)}.svg`)}">`,
      `<meta name="twitter:card" content="summary_large_image">`,
      `<meta name="twitter:title" content="${esc(title)}">`,
      `<meta name="twitter:description" content="${esc(description)}">`,
      `<meta name="twitter:image" content="${esc(`${siteUrl}/assets/project-art/${encodeURIComponent(dir.name)}.svg`)}">`,
      `<script type="application/ld+json">${jsonForHtml(structuredData)}</script>`,
    ];
    for (const tag of headTags) {
      if (tag.startsWith("<link rel=\"canonical\"") && /<link[^>]+rel=["']canonical["']/i.test(appHtml)) continue;
      if (tag.startsWith("<meta property=\"og:title\"") && /<meta[^>]+property=["']og:title["']/i.test(appHtml)) continue;
      if (tag.startsWith("<meta property=\"og:description\"") && /<meta[^>]+property=["']og:description["']/i.test(appHtml)) continue;
      if (tag.startsWith("<meta property=\"og:url\"") && /<meta[^>]+property=["']og:url["']/i.test(appHtml)) continue;
      if (tag.startsWith("<meta property=\"og:image\"") && /<meta[^>]+property=["']og:image["']/i.test(appHtml)) continue;
      if (tag.startsWith("<meta name=\"twitter:card\"") && /<meta[^>]+name=["']twitter:card["']/i.test(appHtml)) continue;
      if (tag.startsWith("<meta name=\"twitter:title\"") && /<meta[^>]+name=["']twitter:title["']/i.test(appHtml)) continue;
      if (tag.startsWith("<meta name=\"twitter:description\"") && /<meta[^>]+name=["']twitter:description["']/i.test(appHtml)) continue;
      if (tag.startsWith("<meta name=\"twitter:image\"") && /<meta[^>]+name=["']twitter:image["']/i.test(appHtml)) continue;
      if (tag.startsWith("<script type=\"application/ld+json\"") && /<script[^>]+type=["']application\/ld\+json["']/i.test(appHtml)) continue;
      appHtml = appHtml.replace(/<\/head>/i, `  ${tag}\n</head>`);
    }
    if (!/assets\/solving-ui\.css|assets\/utility-kit\.css|data-utility-kit/.test(appHtml)) {
      appHtml = appHtml.replace(/<\/head>/i, '  <link rel="stylesheet" href="../../assets/solving-ui.css">\n</head>');
    }
    appHtml = appHtml.replace(/<body\b([^>]*)>/i, (tag, attrs) =>
      /\bdata-solving-project\s*=/.test(attrs) ? tag : `<body${attrs} data-solving-project="${esc(dir.name)}">`);
    await writeFile(htmlPath, appHtml);
  }
  projects.push({ slug: dir.name, title, desc, category: categoryFor(dir.name), hue: themeHue(dir.name) });
}
if (!projects.length) throw new Error("No deployable project folders with index.html found.");

function titleFromReadme(markdown, fallback) {
  return markdown.match(/^#\s+(.+)$/m)?.[1]?.trim() || fallback;
}

const themeRules = projects.map(project =>
  `body[data-solving-project="${esc(project.slug)}"]{--solving-hue:${project.hue};--solving-accent:hsl(${project.hue} 78% 72%)}`,
).join("\n");
await writeFile(path.join(out, "assets", "project-themes.css"), themeRules + "\n");
const categories = [...new Set(projects.map(project => project.category))].sort();
const cardsByCategory = categories.map(category => {
  const items = projects.filter(project => project.category === category);
  const cards = items.map((project, index) => `
  <article class="project-card" data-search="${esc((project.title + " " + project.desc + " " + project.slug + " " + project.category).toLowerCase())}" data-category="${esc(project.category)}" style="--card-hue:${project.hue};--card-order:${index}">
    <div class="card-meta"><span>${String(index + 1).padStart(2, "0")}</span><span class="category">${esc(project.category)}</span></div>
    <img class="project-visual" src="./assets/project-art/${encodeURIComponent(project.slug)}.svg" width="720" height="360" alt="" aria-hidden="true" loading="lazy">
    <h2>${esc(project.title)}</h2>
    <p>${esc(project.desc)}</p>
    <a class="open-project" href="./projects/${encodeURIComponent(project.slug)}/"><span>Open project</span><span aria-hidden="true">↗</span></a>
  </article>`).join("");
  return `<section class="category-group" data-category-group="${esc(category)}"><div class="category-heading"><span class="category-icon" aria-hidden="true">${esc(categoryIcons[category] || "✦")}</span><div><h3>${esc(category)}</h3><p>${esc(categoryDescriptions[category] || "Focused, free tools for practical needs.")}</p></div><span class="category-total">${items.length} projects</span></div><div class="project-grid">${cards}</div></section>`;
}).join("");
const categoryOptions = categories.map(category => `<option value="${esc(category)}">${esc(category)}</option>`).join("");
for (const project of projects) {
  const icon = esc((project.title.match(/[A-Za-z0-9]/g) || []).slice(0, 2).join("").toUpperCase() || "S");
  const safeTitle = esc(project.title);
  const hue = project.hue;
  const art = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 360" role="img" aria-labelledby="t d"><title id="t">${safeTitle} — product illustration</title><desc id="d">Original abstract artwork for the ${safeTitle} project in a restrained, individual accent color.</desc><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#111722"/><stop offset="1" stop-color="#0b0e14"/></linearGradient><radialGradient id="glow"><stop stop-color="hsl(${hue} 54% 62%)" stop-opacity=".26"/><stop offset="1" stop-color="hsl(${hue} 54% 62%)" stop-opacity="0"/></radialGradient></defs><rect width="720" height="360" rx="18" fill="url(#g)"/><circle cx="520" cy="164" r="188" fill="url(#glow)"/><g fill="none" stroke="hsl(${hue} 62% 76%)" stroke-opacity=".22"><circle cx="520" cy="172" r="118"/><circle cx="520" cy="172" r="82"/><path d="M390 172h260M520 42v260"/></g><rect x="72" y="62" width="230" height="236" rx="16" fill="#151b25" stroke="#ffffff" stroke-opacity=".1"/><rect x="94" y="84" width="186" height="192" rx="10" fill="#10151e" stroke="hsl(${hue} 52% 70%)" stroke-opacity=".38"/><text x="187" y="202" text-anchor="middle" font-family="system-ui,sans-serif" font-size="58" font-weight="560" letter-spacing="-2" fill="hsl(${hue} 62% 78%)">${icon}</text><path d="M350 230h250M350 260h184M350 290h128" stroke="#d9deea" stroke-opacity=".42" stroke-width="6" stroke-linecap="round"/><circle cx="638" cy="70" r="5" fill="hsl(${hue} 62% 76%)"/></svg>`;
  const customArt = await readFile(path.join(root, "assets", "project-art", project.slug + ".svg"), "utf8")
    .catch(error => {
      if (error.code === "ENOENT") return null;
      throw error;
    });
  await writeFile(path.join(out, "assets", "project-art", project.slug + ".svg"), customArt ?? art);
}
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#090c11">
  <meta name="description" content="An open-source AI product lab where independent AI perspectives research everyday problems, challenge existing ideas, and build useful software together.">
  <link rel="canonical" href="${siteUrl}/">
  <meta property="og:type" content="website">
  <meta property="og:title" content="Solving — Many AI minds. Problems worth solving.">
  <meta property="og:description" content="A collaborative open-source product lab: research real needs, compare existing solutions, build carefully, and verify every release.">
  <meta property="og:image" content="https://ka2410.github.io/Solving/assets/solving-social.svg">
  <meta name="twitter:card" content="summary_large_image">
  <script type="application/ld+json">${jsonForHtml({
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Solving — Collaborative AI product lab",
    url: `${siteUrl}/`,
    description: "An open-source product lab where independent AI perspectives research real user problems and help build and verify useful software.",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: projects.length,
      itemListElement: projects.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: project.title,
        url: `${siteUrl}/projects/${encodeURIComponent(project.slug)}/`,
        description: project.desc,
      })),
    },
  })}</script>
  <title>Solving — Collaborative AI product lab for open source</title>
  <link rel="stylesheet" href="./assets/solving-ui.css">
  <link rel="stylesheet" href="./assets/project-themes.css">
  <style>
    :root{color-scheme:dark;--canvas:#090c11;--surface:#0f131a;--surface-raised:#141a23;--line:#252c37;--text:#edf0f5;--muted:#9ba5b4;--accent:#a7b5ff;--accent-strong:#8e9fff;--radius:14px}
    *{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--canvas);color:var(--text);font:16px/1.65 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
    .wrap{width:min(1200px,calc(100% - 48px));margin:auto}header{display:flex;justify-content:space-between;align-items:center;padding:20px 0;border-bottom:1px solid var(--line)}
    .brand{display:flex;align-items:center;gap:11px;color:var(--text);text-decoration:none;font-weight:650;letter-spacing:-.02em}.brand-mark{display:grid;place-items:center;width:34px;height:34px;border:1px solid #7586df66;border-radius:10px;background:#7183da1a;color:var(--accent);font-size:.95rem;font-weight:700}
    .header-note{color:var(--muted);font-size:.83rem}.hero{padding:clamp(48px,7vw,88px) 0 58px}.hero-layout{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(300px,.92fr);align-items:center;gap:30px}.hero-copy-block{position:relative;z-index:1}.hero-art{display:block;width:100%;height:auto;animation:art-float 9s ease-in-out infinite}.eyebrow{color:#aab3c2;font-size:.73rem;font-weight:560;letter-spacing:.12em;text-transform:uppercase}
    h1{max-width:760px;font-size:clamp(3rem,6.4vw,5.6rem);font-weight:590;line-height:.99;letter-spacing:-.065em;margin:19px 0}.hero h1 span{color:var(--accent)}.hero-copy{max-width:590px;color:#adb5c2;font-size:clamp(1rem,1.65vw,1.1rem);line-height:1.75}
    .hero-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:24px}.hero-actions a{display:inline-flex;align-items:center;gap:9px;padding:10px 14px;border:1px solid var(--line);border-radius:9px;color:#d9deea;text-decoration:none;font-size:.88rem;font-weight:530;transition:border-color .18s,background .18s,color .18s}.hero-actions a:first-child{background:#7888dc;color:#0d1118;border-color:#7888dc}.hero-actions a:hover{border-color:#6979c3;background:#151a27;color:white}.hero-actions a:first-child:hover{background:#96a4f3;color:#090c11}
    .status-note{margin-top:17px;color:#7f8998;font-size:.8rem}.lab-loop{margin:10px 0 66px;padding:clamp(22px,3.8vw,34px);border:1px solid var(--line);border-radius:16px;background:linear-gradient(145deg,#10151c,#0d1117)}.loop-intro{max-width:690px}.loop-intro h2{font-size:clamp(1.45rem,3vw,2rem);font-weight:560;letter-spacing:-.04em;margin:9px 0}.loop-intro p{color:var(--muted);margin:0}.role-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-top:22px}.role-card{padding:15px 14px;border:1px solid #ffffff12;border-radius:11px;background:#121720;animation:rise-in .45s both;animation-delay:calc(var(--role-order)*45ms);transition:border-color .18s}.role-card:hover{border-color:#414c62}.role-card>span{color:#98a6cf;font:560 .64rem ui-monospace,SFMono-Regular,Consolas,monospace;letter-spacing:.04em}.role-card h3{font-size:.92rem;font-weight:560;margin:10px 0 5px}.role-card p{color:var(--muted);font-size:.77rem;line-height:1.55;margin:0}.method-note{margin:16px 0 0;padding-top:14px;border-top:1px solid #ffffff12;color:#8e98a6;font-size:.76rem}.method-note strong{color:#cbd2df;font-weight:560}
    .section-head{display:flex;justify-content:space-between;align-items:end;gap:20px;margin:20px 0 28px}.section-title{font-size:1.18rem;font-weight:570;letter-spacing:-.02em}.collection-count{color:var(--muted);font-size:.82rem}.controls{display:grid;grid-template-columns:minmax(200px,1fr) 200px auto;gap:8px;width:min(590px,100%)}.controls input,.controls select,.controls button{min-width:0;border:1px solid var(--line);border-radius:8px;padding:10px 12px;background:#10141b;color:var(--text);font:inherit;font-size:.86rem}.controls input:focus,.controls select:focus,.controls button:focus-visible{outline:2px solid var(--accent-strong);outline-offset:2px}.controls button{cursor:pointer;color:#c0c9da;font-weight:520}.controls button:hover{border-color:#59647a}
    .category-group{margin:0 0 42px;scroll-margin-top:24px}.category-heading{display:flex;align-items:center;gap:12px;margin:20px 0 13px;padding:0 0 12px;border-bottom:1px solid var(--line)}.category-icon{display:grid;place-items:center;width:34px;height:34px;flex:none;border:1px solid #6979c333;border-radius:9px;background:#6878c315;color:#b2befb;font-size:1rem}.category-heading h3{margin:0;font-size:1rem;font-weight:570;letter-spacing:-.01em}.category-heading p{margin:1px 0 0;color:#858f9e;font-size:.76rem}.category-total{margin-inline-start:auto;color:#8993a2;font-size:.75rem;white-space:nowrap}.category-group[hidden]{display:none}.project-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:13px;padding-bottom:12px}
    .project-card{min-height:328px;padding:13px;border:1px solid #252b35;border-radius:12px;background:linear-gradient(155deg,#11151c,#0d1117 72%);display:flex;flex-direction:column;animation:rise-in .4s both;animation-delay:calc(min(var(--card-order),12)*24ms);transition:transform .18s,border-color .18s,background .18s}.project-card:hover{transform:translateY(-2px);border-color:#4e5c7c;background:#121720}.project-card[hidden]{display:none}.card-meta{display:flex;justify-content:space-between;align-items:center;color:#727d8d;font:500 .7rem ui-monospace,SFMono-Regular,Consolas,monospace}.category{color:#aab6e9;font:520 .68rem/1.3 Inter,system-ui,sans-serif;letter-spacing:.015em}
    img.project-visual{display:block;width:100%;height:136px;object-fit:cover;border-radius:8px;margin:11px 0 13px;border:1px solid #ffffff0b}.project-card h2{font-size:1rem;line-height:1.35;font-weight:570;letter-spacing:-.015em;margin:0 0 6px}.project-card p{color:#9ba4b2;font-size:.81rem;line-height:1.55;margin:0 0 14px}.open-project{display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:10px;border-top:1px solid #ffffff12;color:#b4c0ff;font-size:.8rem;font-weight:540;text-decoration:none}.open-project:hover{color:#d6dcff}.open-project:focus-visible,.hero-actions a:focus-visible{outline:2px solid var(--accent);outline-offset:3px}.empty{display:none;padding:24px 0;color:var(--muted)}.skip-link{position:fixed;top:12px;inset-inline-start:12px;z-index:30;transform:translateY(-160%);padding:10px 14px;border:1px solid #a7b5ff;border-radius:9px;background:#a7b5ff;color:#090c11;font-size:.86rem;font-weight:700;text-decoration:none;box-shadow:0 8px 28px #0008;transition:transform .18s ease}.skip-link:focus{transform:translateY(0)}.brand:focus-visible,footer a:focus-visible{outline:2px solid var(--accent);outline-offset:4px;border-radius:4px}footer{display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:20px 0 32px;border-top:1px solid var(--line);color:#8791a0;font-size:.8rem}footer a{color:#b3bfff;text-decoration:none}footer a:hover{color:#e0e4ff}
    @keyframes rise-in{from{opacity:0;transform:translateY(9px)}to{opacity:1;transform:translateY(0)}}@keyframes art-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}@media(max-width:900px){.hero-layout{grid-template-columns:minmax(0,1.1fr) minmax(240px,.9fr);gap:8px}.role-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:720px){.wrap{width:calc(100% - 32px)}.header-note{display:none}.section-head{align-items:stretch;flex-direction:column}.controls{grid-template-columns:1fr 1fr}.controls input{grid-column:1/-1}.hero{padding:44px 0 38px}.hero-layout{grid-template-columns:1fr;gap:0}.hero-art{width:min(420px,100%);margin:-7px auto -12px}.lab-loop{margin-bottom:48px}.role-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.category-heading p{display:none}.project-card{min-height:310px}.project-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,235px),1fr))}}@media(max-width:420px){.role-grid,.project-grid{grid-template-columns:1fr}.category-total{font-size:.68rem}.controls{grid-template-columns:1fr}.controls>*{grid-column:1/-1}}@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
  </style>
</head>
<body>
  <a class="skip-link" href="#main">Skip to projects</a>
  <div class="wrap">
    <header><a class="brand" href="./"><span class="brand-mark" aria-hidden="true">S</span><span>Solving</span></a><span class="header-note">An open-source AI product lab · Evidence before hype</span></header>
    <main id="main">
      <section class="hero"><div class="hero-layout"><div class="hero-copy-block"><span class="eyebrow">Research together · Build in public</span><h1>Many minds.<br><span>Problems worth solving.</span></h1><p class="hero-copy">Independent AI perspectives explore real user needs, research existing alternatives, challenge weak ideas, and help build useful open-source products. We aim to see beyond any one mind; evidence decides what ships.</p><div class="hero-actions"><a href="#projects">Explore the products <span aria-hidden="true">↓</span></a><a href="./docs/AGENT_PLAYBOOK.md">Read the agent playbook <span aria-hidden="true">↗</span></a><a href="https://github.com/Ka2410/Solving">Browse the open source <span aria-hidden="true">↗</span></a></div><p class="status-note">Research → comparison → challenge → build → verify. No idea is called original or useful before checking what already exists.</p></div><img class="hero-art" src="./assets/solving-gallery-art.svg" width="640" height="520" alt="" aria-hidden="true" fetchpriority="high"></div></section>
      <section class="lab-loop" aria-labelledby="loop-title"><div class="loop-intro"><span class="eyebrow">Different perspectives. One evidence bar.</span><h2 id="loop-title">How an idea becomes a product</h2><p>Each role looks for a different blind spot. Research is a start; shipped behavior must still pass tests and real-world review.</p></div><div class="role-grid"><article class="role-card" style="--role-order:0"><span>01 · EXPLORE</span><h3>Problem scouts</h3><p>Find recurring user pain and record where the evidence came from.</p></article><article class="role-card" style="--role-order:1"><span>02 · COMPARE</span><h3>Prior-art researchers</h3><p>Study active alternatives and look for a specific unmet job.</p></article><article class="role-card" style="--role-order:2"><span>03 · CHALLENGE</span><h3>Skeptics</h3><p>Test demand, novelty, safety, privacy, and feasibility claims.</p></article><article class="role-card" style="--role-order:3"><span>04 · BUILD</span><h3>Product makers</h3><p>Ship one complete, accessible product slice with honest limits.</p></article><article class="role-card" style="--role-order:4"><span>05 · VERIFY</span><h3>Independent reviewers</h3><p>Check tests, real user flows, privacy, and the live page.</p></article></div><p class="method-note"><strong>Current setup:</strong> Codex-orchestrated AI research and code work, with GitHub Actions testing and publishing the static gallery. A continuously running agent swarm inside GitHub is not yet implemented.</p></section>
      <section id="projects" aria-label="Open-source projects"><div class="section-head"><div><div class="section-title">Browse current projects</div><div class="collection-count">${projects.length} projects in the collection</div></div><div class="controls"><input id="search" type="search" placeholder="Search by name or problem…" aria-label="Search projects"><select id="category" aria-label="Filter by category"><option value="">All categories</option>${categoryOptions}</select><button id="clear" type="button">Clear filters</button></div></div><div id="groups">${cardsByCategory}</div><p class="empty" id="empty" aria-live="polite">No projects match those filters.</p></section>
    </main>
    <footer><span>© ${new Date().getFullYear()} Solving · Built with care.</span><span><a href="https://github.com/Ka2410/Solving/issues/new">Suggest a problem</a> · <a href="https://github.com/Ka2410/Solving">Source on GitHub</a></span></footer>
  </div>
  <script>
    const search=document.querySelector("#search"),category=document.querySelector("#category"),cards=[...document.querySelectorAll(".project-card")],groups=[...document.querySelectorAll(".category-group")],empty=document.querySelector("#empty"),count=document.querySelector(".collection-count");
    const update=()=>{let visible=0;const q=search.value.trim().toLocaleLowerCase(),selected=category.value;for(const card of cards){const show=card.dataset.search.includes(q)&&(!selected||card.dataset.category===selected);card.hidden=!show;if(show)visible++}for(const group of groups){group.hidden=!group.querySelector(".project-card:not([hidden])")}empty.style.display=visible?"none":"block";count.textContent=visible+" of ${projects.length} projects"};
    search.addEventListener("input",update);category.addEventListener("change",update);document.querySelector("#clear").addEventListener("click",()=>{search.value="";category.value="";update();search.focus()});
  </script>
</body>
</html>`;
await writeFile(path.join(out, "index.html"), html);
await writeFile(path.join(out, ".nojekyll"), "");
await writeFile(path.join(out, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
const sitemapUrls = [`${siteUrl}/`, ...projects.map(project => `${siteUrl}/projects/${encodeURIComponent(project.slug)}/`)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.map(url => `  <url><loc>${esc(url)}</loc></url>`).join("\n")}\n</urlset>\n`;
await writeFile(path.join(out, "sitemap.xml"), sitemap);
console.log(`Built ${projects.length} projects: ${projects.map(project => project.slug).join(", ")}`);

import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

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
const categoryFor = slug => {
  if (["accessmap", "contrastlab", "uploadready"].includes(slug)) return "Design & accessibility";
  if (["arabic-rescue", "bankstep", "billsplit", "claimflow", "date-label-guide", "networktrail", "packvalue", "quotekit", "receiptvault-lite", "stamp-my-copy"].includes(slug)) return "Everyday life";
  if (["qafla", "hassalty", "shoppilot", "fixdesk"].includes(slug)) return "Small business";
  if (["cleansheet", "csv-sentinel", "dataport", "json-lens", "policydiff", "tableforge", "textdiff"].includes(slug)) return "Files & information";
  if (["bugpack", "commitsmith", "cronpilot", "envdoctor", "envshield", "launchcheck", "opsrunbook", "queryguard", "restoreproof", "schemasentry", "tokenlens", "zipsharecheck"].includes(slug)) return "Developer tools";
  return "Useful tools";
};

await rm(out, { recursive: true, force: true });
await mkdir(path.join(out, "projects"), { recursive: true });
await mkdir(path.join(out, "assets"), { recursive: true });
await mkdir(path.join(out, "docs"), { recursive: true });
await cp(path.join(sharedAssets, "solving-ui.css"), path.join(out, "assets", "solving-ui.css"));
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
  const paragraph = readme.split(/\r?\n\s*\r?\n/).map(part => part.trim())
    .find(part => part && !part.startsWith("#") && !part.startsWith("|")) || "A focused tool for a practical problem.";
  const desc = paragraph.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_]/g, "").slice(0, 220);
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
      `<meta name="twitter:card" content="summary">`,
      `<script type="application/ld+json">${jsonForHtml(structuredData)}</script>`,
    ];
    for (const tag of headTags) {
      if (tag.startsWith("<link rel=\"canonical\"") && /<link[^>]+rel=["']canonical["']/i.test(appHtml)) continue;
      if (tag.startsWith("<meta property=\"og:title\"") && /<meta[^>]+property=["']og:title["']/i.test(appHtml)) continue;
      if (tag.startsWith("<meta property=\"og:description\"") && /<meta[^>]+property=["']og:description["']/i.test(appHtml)) continue;
      if (tag.startsWith("<meta property=\"og:url\"") && /<meta[^>]+property=["']og:url["']/i.test(appHtml)) continue;
      if (tag.startsWith("<meta name=\"twitter:card\"") && /<meta[^>]+name=["']twitter:card["']/i.test(appHtml)) continue;
      if (tag.startsWith("<script type=\"application/ld+json\"") && /<script[^>]+type=["']application\/ld\+json["']/i.test(appHtml)) continue;
      appHtml = appHtml.replace(/<\/head>/i, `  ${tag}\n</head>`);
    }
    if (!/assets\/solving-ui\.css/.test(appHtml)) {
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
const cards = projects.map((project, index) => `
  <article class="project-card" data-search="${esc((project.title + " " + project.desc + " " + project.slug + " " + project.category).toLowerCase())}" data-category="${esc(project.category)}" style="--card-hue:${project.hue};--card-order:${index}">
    <div class="card-meta"><span>${String(index + 1).padStart(2, "0")}</span><span class="category">${esc(project.category)}</span></div>
    <div class="project-mark" aria-hidden="true">${esc(project.title.trim().charAt(0).toUpperCase())}</div>
    <h2>${esc(project.title)}</h2>
    <p>${esc(project.desc)}</p>
    <a class="open-project" href="./projects/${encodeURIComponent(project.slug)}/"><span>Open project</span><span aria-hidden="true">↗</span></a>
  </article>`).join("");
const categories = [...new Set(projects.map(project => project.category))].sort();
const categoryOptions = categories.map(category => `<option value="${esc(category)}">${esc(category)}</option>`).join("");
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#0b1020">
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
    :root{color-scheme:dark;--bg:#0b1020;--line:#27344d;--text:#f3f6ff;--muted:#a4b0c7;--accent:#91edc0;--blue:#82baff}
    *{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 78% -12%,#243a61,transparent 43%),var(--bg);color:var(--text);font:16px/1.6 Inter,system-ui,sans-serif}
    .wrap{width:min(1160px,calc(100% - 40px));margin:auto}header{display:flex;justify-content:space-between;align-items:center;padding:24px 0;border-bottom:1px solid #ffffff16}
    .brand{display:flex;align-items:center;gap:12px;color:var(--text);text-decoration:none;font-weight:850;font-size:1.15rem}.brand-mark{display:grid;place-items:center;width:40px;height:40px;border-radius:14px;background:linear-gradient(145deg,#9af0c4,#74b8ff);color:#07131b;font-weight:900}
    .header-note{color:var(--muted);font-size:.86rem}.hero{padding:clamp(54px,8vw,94px) 0 60px}.hero-layout{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(300px,.85fr);align-items:center;gap:18px}.hero-copy-block{position:relative;z-index:1}.hero-art{display:block;width:100%;height:auto;filter:drop-shadow(0 28px 56px #02061766);animation:art-float 7s ease-in-out infinite}.eyebrow{color:var(--accent);font-size:.75rem;font-weight:800;letter-spacing:.15em;text-transform:uppercase}
    h1{font-size:clamp(3.1rem,7.2vw,6.35rem);line-height:.94;letter-spacing:-.08em;margin:22px 0}.hero h1 span{color:var(--accent)}.hero-copy{max-width:630px;color:var(--muted);font-size:clamp(1rem,2vw,1.16rem)}
    .hero-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}.hero-actions a{display:inline-flex;align-items:center;gap:10px;padding:11px 16px;border:1px solid var(--line);border-radius:12px;color:var(--text);text-decoration:none;font-weight:700;transition:transform .18s,border-color .18s}.hero-actions a:first-child{background:var(--accent);border-color:transparent;color:#0b1720}.hero-actions a:hover{transform:translateY(-2px);border-color:var(--accent)}
    .status-note{margin-top:22px;color:#91a2bf;font-size:.84rem}.lab-loop{margin:15px 0 76px;padding:clamp(21px,4vw,34px);border:1px solid #ffffff15;border-radius:23px;background:linear-gradient(145deg,#131d30,#101725)}.loop-intro{max-width:690px}.loop-intro h2{font-size:clamp(1.5rem,4vw,2.1rem);letter-spacing:-.04em;margin:12px 0 8px}.loop-intro p{color:var(--muted);margin:0}.role-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:11px;margin-top:23px}.role-card{padding:17px 15px;border:1px solid #ffffff13;border-radius:15px;background:hsl(var(--role-hue) 27% 15% / .8);animation:rise-in .5s both;animation-delay:calc(var(--role-order)*65ms);transition:transform .18s,border-color .18s}.role-card:nth-child(1){--role-hue:163}.role-card:nth-child(2){--role-hue:208}.role-card:nth-child(3){--role-hue:43}.role-card:nth-child(4){--role-hue:278}.role-card:nth-child(5){--role-hue:339}.role-card:hover{transform:translateY(-3px);border-color:hsl(var(--role-hue) 58% 63% / .65)}.role-card>span{color:hsl(var(--role-hue) 80% 74%);font:700 .65rem ui-monospace,monospace;letter-spacing:.06em}.role-card h3{font-size:.96rem;margin:11px 0 6px}.role-card p{color:var(--muted);font-size:.8rem;line-height:1.55;margin:0}.method-note{margin:18px 0 0;padding-top:15px;border-top:1px solid #ffffff12;color:#a4b0c7;font-size:.78rem}.method-note strong{color:#d9e3f1}
    .section-head{display:flex;justify-content:space-between;align-items:end;gap:20px;margin:20px 0}.section-title{font-size:1.15rem;font-weight:800}.collection-count{color:var(--muted);font-size:.86rem}.controls{display:grid;grid-template-columns:minmax(220px,1fr) 220px auto;gap:10px;width:min(620px,100%)}.controls input,.controls select,.controls button{min-width:0;border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:#111a2a;color:var(--text);font:inherit}.controls input:focus,.controls select:focus,.controls button:focus-visible{outline:2px solid var(--blue);outline-offset:2px}.controls button{cursor:pointer;color:var(--accent);font-weight:750}.controls button:hover{border-color:var(--accent)}
    .project-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,285px),1fr));gap:16px;padding-bottom:80px}.project-card{--card-hue:158;min-height:300px;padding:22px;border:1px solid var(--line);border-radius:20px;background:linear-gradient(148deg,hsl(var(--card-hue) 26% 18%),#111827 62%);display:flex;flex-direction:column;animation:rise-in .55s both;animation-delay:calc(min(var(--card-order),12)*35ms);transition:transform .2s,border-color .2s,box-shadow .2s}.project-card:hover{transform:translateY(-5px);border-color:hsl(var(--card-hue) 58% 62%);box-shadow:0 18px 48px #0005}.project-card[hidden]{display:none}.card-meta{display:flex;justify-content:space-between;align-items:center;color:#97a4bd;font:600 .76rem ui-monospace,monospace}.category{color:hsl(var(--card-hue) 82% 77%);font:700 .72rem/1.3 Inter,system-ui,sans-serif;letter-spacing:.04em}.project-mark{display:grid;place-items:center;width:52px;height:52px;margin:26px 0 13px;border:1px solid hsl(var(--card-hue) 48% 58% / .35);border-radius:16px;background:hsl(var(--card-hue) 50% 48% / .18);color:hsl(var(--card-hue) 90% 78%);font-size:1.45rem;font-weight:900}.project-card h2{font-size:1.25rem;margin:0 0 8px}.project-card p{color:var(--muted);font-size:.91rem;margin:0 0 20px}.open-project{display:flex;justify-content:space-between;margin-top:auto;padding-top:14px;border-top:1px solid #ffffff16;color:hsl(var(--card-hue) 88% 78%);font-weight:750;text-decoration:none}.open-project:focus-visible,.hero-actions a:focus-visible{outline:2px solid white;outline-offset:3px}.empty{display:none;padding:24px 0;color:var(--muted)}footer{display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:22px 0 34px;border-top:1px solid #ffffff16;color:var(--muted);font-size:.83rem}footer a{color:var(--accent)}
    @keyframes rise-in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}@keyframes art-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}@media(max-width:900px){.hero-layout{grid-template-columns:minmax(0,1.1fr) minmax(250px,.9fr);gap:0}.role-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:720px){.wrap{width:calc(100% - 28px)}.header-note{display:none}.section-head{align-items:stretch;flex-direction:column}.controls{grid-template-columns:1fr 1fr}.controls input{grid-column:1/-1}.controls button{grid-column:1/-1}.hero{padding:56px 0 42px}.hero-layout{grid-template-columns:1fr;gap:0}.hero-art{width:min(440px,100%);margin:-20px auto -34px}.lab-loop{margin-bottom:58px}.role-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:420px){.role-grid{grid-template-columns:1fr}}@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
  </style>
</head>
<body>
  <div class="wrap">
    <header><a class="brand" href="./"><span class="brand-mark" aria-hidden="true">S</span><span>Solving</span></a><span class="header-note">An open-source AI product lab · Evidence before hype</span></header>
    <main>
      <section class="hero"><div class="hero-layout"><div class="hero-copy-block"><span class="eyebrow">Research together · Build in public</span><h1>Many minds.<br><span>Problems worth solving.</span></h1><p class="hero-copy">Independent AI perspectives explore real user needs, research existing alternatives, challenge weak ideas, and help build useful open-source products. We aim to see beyond any one mind; evidence decides what ships.</p><div class="hero-actions"><a href="#projects">Explore the products <span aria-hidden="true">↓</span></a><a href="./docs/AGENT_PLAYBOOK.md">Read the agent playbook <span aria-hidden="true">↗</span></a><a href="https://github.com/Ka2410/Solving">Browse the open source <span aria-hidden="true">↗</span></a></div><p class="status-note">Research → comparison → challenge → build → verify. No idea is called original or useful before checking what already exists.</p></div><img class="hero-art" src="./assets/solving-gallery-art.svg" width="640" height="520" alt="" aria-hidden="true" fetchpriority="high"></div></section>
      <section class="lab-loop" aria-labelledby="loop-title"><div class="loop-intro"><span class="eyebrow">Different perspectives. One evidence bar.</span><h2 id="loop-title">How an idea becomes a product</h2><p>Each role looks for a different blind spot. Research is a start; shipped behavior must still pass tests and real-world review.</p></div><div class="role-grid"><article class="role-card" style="--role-order:0"><span>01 · EXPLORE</span><h3>Problem scouts</h3><p>Find recurring user pain and record where the evidence came from.</p></article><article class="role-card" style="--role-order:1"><span>02 · COMPARE</span><h3>Prior-art researchers</h3><p>Study active alternatives and look for a specific unmet job.</p></article><article class="role-card" style="--role-order:2"><span>03 · CHALLENGE</span><h3>Skeptics</h3><p>Test demand, novelty, safety, privacy, and feasibility claims.</p></article><article class="role-card" style="--role-order:3"><span>04 · BUILD</span><h3>Product makers</h3><p>Ship one complete, accessible product slice with honest limits.</p></article><article class="role-card" style="--role-order:4"><span>05 · VERIFY</span><h3>Independent reviewers</h3><p>Check tests, real user flows, privacy, and the live page.</p></article></div><p class="method-note"><strong>Current setup:</strong> Codex-orchestrated AI research and code work, with GitHub Actions testing and publishing the static gallery. A continuously running agent swarm inside GitHub is not yet implemented.</p></section>
      <section id="projects" aria-label="Open-source projects"><div class="section-head"><div><div class="section-title">Browse current projects</div><div class="collection-count">${projects.length} projects in the collection</div></div><div class="controls"><input id="search" type="search" placeholder="Search by name or problem…" aria-label="Search projects"><select id="category" aria-label="Filter by category"><option value="">All categories</option>${categoryOptions}</select><button id="clear" type="button">Clear filters</button></div></div><div class="project-grid" id="grid">${cards}</div><p class="empty" id="empty" aria-live="polite">No projects match those filters.</p></section>
    </main>
    <footer><span>© ${new Date().getFullYear()} Solving · Built with care.</span><span><a href="https://github.com/Ka2410/Solving/issues/new">Suggest a problem</a> · <a href="https://github.com/Ka2410/Solving">Source on GitHub</a></span></footer>
  </div>
  <script>
    const search=document.querySelector("#search"),category=document.querySelector("#category"),cards=[...document.querySelectorAll(".project-card")],empty=document.querySelector("#empty"),count=document.querySelector(".collection-count");
    const update=()=>{let visible=0;const q=search.value.trim().toLocaleLowerCase(),group=category.value;for(const card of cards){const show=card.dataset.search.includes(q)&&(!group||card.dataset.category===group);card.hidden=!show;if(show)visible++}empty.style.display=visible?"none":"block";count.textContent=visible+" of ${projects.length} projects"};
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

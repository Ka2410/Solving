import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
const root=process.cwd(),src=path.join(root,"projects"),out=path.join(root,"dist");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
await rm(out,{recursive:true,force:true});
await mkdir(path.join(out,"projects"),{recursive:true});
const dirs=(await readdir(src,{withFileTypes:true})).filter(x=>x.isDirectory()).sort((a,b)=>a.name.localeCompare(b.name));
const projects=[];
const site='https://ka2410.github.io/Solving';
for(const d of dirs){
 const folder=path.join(src,d.name),names=await readdir(folder);
 if(!names.includes("index.html"))continue;
 const md=await readFile(path.join(folder,"README.md"),"utf8").catch(()=>"");
 const title=md.match(/^#\s+(.+)$/m)?.[1]?.trim()||d.name;
 const desc=(md.split(/\r?\n\s*\r?\n/).map(x=>x.trim()).find(x=>x&&!x.startsWith("#")&&!x.startsWith("|"))||"A focused tool for a practical problem.").replace(/\[([^\]]+)\]\([^)]+\)/g,"$1").replace(/[*_]/g,"").slice(0,220);
 await cp(folder,path.join(out,"projects",d.name),{recursive:true});
 const pagePath=path.join(out,"projects",d.name,"index.html");
 let page=await readFile(pagePath,"utf8");
 const canonical=site+"/projects/"+d.name+"/";
 const meta=(name,content)=>'<meta name="'+name+'" content="'+esc(content)+'">';
 const property=(name,content)=>'<meta property="'+name+'" content="'+esc(content)+'">';
 if(page.includes("</head>")){
  const titleTag=page.includes("<title>")?page.split("<title>")[1].split("</title>")[0].trim():title+" · Solving";
  const description=page.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i)?.[1]||desc;
  const additions='<link rel="canonical" href="'+canonical+'">'+property("og:type","website")+property("og:title",titleTag)+property("og:description",description)+property("og:url",canonical)+meta("twitter:card","summary")+meta("twitter:title",titleTag)+meta("twitter:description",description);
  if(!/rel=["']canonical["']/i.test(page))page=page.replace("</head>",additions+"</head>");
  await writeFile(pagePath,page);
 }
 projects.push({slug:d.name,title,desc,canonical});
}
if(!projects.length)throw new Error("No deployable project folders with index.html found.");
const cards=projects.map((p,i)=>'<article class="card" data-search="'+esc((p.title+" "+p.desc+" "+p.slug).toLowerCase())+'"><div class="meta"><span>PROJECT / '+String(i+1).padStart(2,"0")+'</span><span class="live">● LIVE DEMO</span></div><div class="glyph">'+esc(p.title[0].toUpperCase())+'</div><h2>'+esc(p.title)+'</h2><p>'+esc(p.desc)+'</p><a href="./projects/'+encodeURIComponent(p.slug)+'/">Explore project <b>↗</b></a></article>').join("");
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#090e18"><meta name="description" content="A curated collection of independent, privacy-conscious software products built to solve real problems."><meta property="og:type" content="website"><meta property="og:title" content="Solving · Small tools. Real problems."><meta property="og:description" content="Explore practical software products and try every live demo."><meta name="twitter:card" content="summary_large_image"><title>Solving | Small tools. Real problems.</title><link rel="stylesheet" href="./gallery.css"></head><body><div class="shell"><header><a class="brand" href="./"><i>S</i>Solving</a><nav><a href="#projects">Projects</a><a href="https://github.com/Ka2410/Solving/blob/main/RESEARCH_AND_IDEAS.md">Research</a><a href="https://github.com/Ka2410/Solving">GitHub ↗</a></nav></header><main><section class="hero"><span class="eyebrow">INDEPENDENT SOFTWARE COLLECTION</span><h1>Small tools.<br><em>Real problems.</em></h1><p>Focused, privacy-conscious products built around useful workflows, honest limitations and interfaces that get out of your way.</p><a class="cta" href="#projects">Explore '+projects.length+' projects ↓</a></section><section id="projects"><div class="section-head"><div><h2>Project gallery</h2><p>'+projects.length+' independent tools · live browser demos</p></div><input id="search" type="search" placeholder="Search by name or problem…" aria-label="Search projects"></div><div class="grid">'+cards+'</div><p id="empty">No projects match that search.</p></section></main><footer><span>© '+new Date().getFullYear()+' Solving · Built with care.</span><span>Privacy-conscious by default · Open source where licensed</span><a href="https://github.com/Ka2410/Solving">Inspect the code ↗</a></footer></div><script>const i=document.querySelector("#search"),c=[...document.querySelectorAll(".card")],e=document.querySelector("#empty");i.addEventListener("input",()=>{let n=0,q=i.value.trim().toLowerCase();c.forEach(x=>{let ok=x.dataset.search.includes(q);x.hidden=!ok;if(ok)n++});e.style.display=n?"none":"block"});</script></body></html>';
await writeFile(path.join(out,"index.html"),html.replace("</head>",'<link rel="canonical" href="'+site+'/"><meta property="og:url" content="'+site+'/"></head>'));
await writeFile(path.join(out,"gallery.css"),await readFile(path.join(root,"gallery.css"),"utf8").catch(()=>""));
const urls=[site+"/",...projects.map(p=>p.canonical)];
const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(url=>'  <url><loc>'+url+'</loc></url>').join("\n")+"\n</urlset>\n";
await writeFile(path.join(out,"sitemap.xml"),xml);
await writeFile(path.join(out,"robots.txt"),"User-agent: *\nAllow: /\nSitemap: "+site+"/sitemap.xml\n");
await writeFile(path.join(out,"404.html"),'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found · Solving</title><link rel="stylesheet" href="./gallery.css"><main class="shell"><h1>Page not found.</h1><p>This project page may have moved.</p><a href="./">Return to the Solving project gallery</a></main></html>');

await writeFile(path.join(out,".nojekyll"),"");
console.log("Built "+projects.length+" projects: "+projects.map(p=>p.slug).join(", "));

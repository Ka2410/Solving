function attr(tag,name){
  const match=String(tag).match(new RegExp("(?:^|\\s)"+name+"\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))","i"));
  return match ? (match[1]??match[2]??match[3]??"").trim() : "";
}
function tags(source,name){return [...String(source).matchAll(new RegExp("<"+name+"(?=[\\s/>])[^>]*>","gi"))].map(match=>match[0]);}
function stripNonMarkup(source){
  // This tool reviews a static HTML snapshot. Ignore markup-like text inside
  // comments, scripts, and styles so examples/code do not become fake elements.
  return String(source??"")
    .replace(/<!--[\s\S]*?-->/g,"")
    .replace(/<script(?=[\s/>])[^>]*>[\s\S]*?<\/script\s*>/gi,"")
    .replace(/<style(?=[\s/>])[^>]*>[\s\S]*?<\/style\s*>/gi,"");
}
function inspectAccessibility(html){
  const source=stripNonMarkup(html), findings=[];
  const push=(ok,title,detail)=>findings.push({status:ok?"pass":"review",title,detail});
  const imgs=tags(source,"img");
  push(imgs.every(tag=>/\balt\s*=/i.test(tag)),"Image text alternatives","Check each image: informative images need meaningful alt text; decorative images need alt=\"\".");
  const buttons=[...source.matchAll(/<button(?=[\s/>])([^>]*)>([\s\S]*?)<\/button>/gi)];
  push(buttons.every(match=>attr(match[1],"aria-label")||attr(match[1],"aria-labelledby")||match[2].replace(/<[^>]+>/g,"").trim()),"Button names","Every button needs a clear accessible name, including icon-only controls.");
  const controls=[...source.matchAll(/<(input|select|textarea)(?=[\s/>])([^>]*)>/gi)];
  const labels=new Set([...source.matchAll(/<label(?=[\s/>])([^>]*)>/gi)].map(match=>attr(match[1],"for")).filter(Boolean));
  const controlsNamed=controls.every(match=>{
    const tag=match[1].toLowerCase(),attrs=match[2],type=attr(attrs,"type").toLowerCase();
    if(tag==="input"&&["hidden","submit","button","reset"].includes(type))return true;
    const id=attr(attrs,"id");
    const explicitlyNamed=Boolean(attr(attrs,"aria-label")||attr(attrs,"aria-labelledby"));
    if(tag==="input"&&type==="image"){
      // An image submit control gets its accessible name from alt (or an explicit label).
      return Boolean(attr(attrs,"alt")||explicitlyNamed||(id&&labels.has(id)));
    }
    const before=source.slice(0,match.index).toLowerCase();
    const opening=before.lastIndexOf("<label");
    const closing=before.lastIndexOf("</label");
    const openingEnd=before.indexOf(">",opening);
    const closingAfter=source.toLowerCase().indexOf("</label",match.index);
    const wrappedByLabel=opening>closing&&openingEnd>=0&&openingEnd<match.index&&closingAfter>=0;
    return Boolean(attr(attrs,"aria-label")||attr(attrs,"aria-labelledby")||(id&&labels.has(id))||wrappedByLabel);
  });
  push(controlsNamed,"Form control labels","Associate each input, select, and textarea with a visible label or a non-empty accessible name.");
  const levels=[...source.matchAll(/<h([1-6])(?=[\s/>])/gi)].map(match=>Number(match[1]));
  push(levels.every((level,index)=>index===0||level<=levels[index-1]+1),"Heading sequence","Avoid skipped heading levels and use headings to express structure.");
  push(levels.filter(level=>level===1).length===1,"Primary page heading","Provide one clear H1 that describes the page's main topic.");
  const ids=[...source.matchAll(/(?:^|\s)id\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/gi)].map(match=>(match[1]??match[2]??match[3]).trim()).filter(Boolean);
  push(new Set(ids).size===ids.length,"Unique element IDs","IDs should be unique so labels, fragments, and ARIA references resolve predictably.");

  const idSet=new Set(ids);
  const idRefAttributes=["for","aria-labelledby","aria-describedby","aria-controls","aria-owns","aria-activedescendant","aria-details","aria-errormessage"];
  const dangling=[];
  for(const match of source.matchAll(/<([a-z][\w:-]*)(?=[\s/>])[^>]*>/gi)){
    const tag=match[0],tagName=match[1].toLowerCase();
    for(const name of idRefAttributes){
      if(name==="for"&&tagName!=="label")continue;
      if(name.startsWith("aria-")&&!/^(aria-labelledby|aria-describedby|aria-controls|aria-owns|aria-activedescendant|aria-details|aria-errormessage)$/.test(name))continue;
      const value=attr(tag,name);
      if(!value)continue;
      for(const target of value.split(/\s+/).filter(Boolean)){
        if(!idSet.has(target))dangling.push(name+" → "+target);
      }
    }
  }
  push(dangling.length===0,"ID reference targets","Check label-for and ARIA ID references. Every referenced target should exist in this HTML snapshot; dynamic widgets may need a manual review.");

  const lang=source.match(/<html(?=[\s/>])([^>]*)>/i);
  push(Boolean(lang&&attr(lang[1],"lang")),"Page language","Declare a non-empty language tag on the html element.");
  push(/<title(?=[\s/>])[^>]*>\s*[^<\s][\s\S]*?<\/title>/i.test(source),"Document title","Give the page a concise, descriptive document title.");
  return findings;
}
function summarizeFindings(findings){const total=Array.isArray(findings)?findings.length:0;const passed=Array.isArray(findings)?findings.filter(item=>item&&item.status==="pass").length:0;return {total,passed,review:total-passed};}
if(typeof module!=="undefined"&&module.exports)module.exports={inspectAccessibility,summarizeFindings};
if(typeof document!=="undefined"){
  const $=id=>document.getElementById(id);
  function esc(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function run(){
    const findings=inspectAccessibility($("html").value),summary=summarizeFindings(findings);
    const state=summary.review?"needs-review":"clear";
    const summaryMarkup='<section class="scan-summary '+state+'" aria-label="Scan summary"><div class="summary-copy"><span class="summary-kicker">SCAN SUMMARY</span><strong>'+summary.passed+' / '+summary.total+' checks passed</strong><span class="summary-detail">'+summary.review+' need review</span></div><progress max="'+Math.max(summary.total,1)+'" value="'+summary.passed+'" aria-label="Checks passed"></progress></section>';
    $("output").innerHTML=summaryMarkup+findings.map(x=>'<article class="finding '+x.status+'"><strong>'+esc(x.title)+'</strong><p>'+esc(x.detail)+'</p></article>').join("");
  }
  $("scan").addEventListener("click",run);
  $("sample").addEventListener("click",()=>{$("html").value='<html lang="en"><head><title>Example</title></head><h1>Page</h1><img src="x"><button><svg></svg></button><input id="email"><label for="email">Email</label><h3>Skipped</h3></html>';run();});
}

const SECRET_PATTERNS=[
  /(authorization\s*[:=]\s*bearer\s+)[^\s,;]+/gi,
  /(api[_-]?key|access[_-]?token|refresh[_-]?token|client[_-]?secret|password|passwd|secret)(\s*["']?\s*[:=]\s*["']?)[^\s,"';]+/gi,
  /(\b[a-z][a-z0-9+.-]*:\/\/[^\s\/:@]+:)[^\s\/@]+(@)/gi,
  /([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/gi,
];
function redactSecrets(text){
  let out=String(text??"");
  out=out.replace(SECRET_PATTERNS[0],"$1[REDACTED]");
  out=out.replace(SECRET_PATTERNS[1],"$1$2[REDACTED]");
  out=out.replace(SECRET_PATTERNS[2],"$1[REDACTED]$2");
  out=out.replace(SECRET_PATTERNS[3],"[EMAIL REDACTED]");
  return out;
}
function buildReport({title="",environment="",steps="",logs="",redact=true}={}){const clean=s=>redact?redactSecrets(s):String(s??"");return `# ${clean(title)||"Bug report"}\n\n## Environment\n${clean(environment)||"Not provided"}\n\n## Steps to reproduce\n${clean(steps)||"Not provided"}\n\n## Logs\n\`\`\`text\n${clean(logs)||"No logs attached"}\n\`\`\`\n\n> Review this report before sharing. Automated redaction is heuristic and may miss secrets.`;}
function findSecretWarnings(text){return (String(text??"").match(/(?:bearer\s+|api[_-]?key\s*["']?\s*[:=]|password\s*["']?\s*[:=]|token\s*["']?\s*[:=]|:\/\/[^\s\/:@]+:)/gi)||[]).length;}

if(typeof module!=="undefined"&&module.exports)module.exports={redactSecrets,buildReport,findSecretWarnings};
if(typeof document!=="undefined"){const $=id=>document.getElementById(id);let report="";function build(){report=buildReport({title:$("title").value,environment:$("environment").value,steps:$("steps").value,logs:$("logs").value,redact:$("redact").checked});$("output").textContent=report;} $("preview").addEventListener("click",build);$("copy").addEventListener("click",async()=>{if(!report)build();await navigator.clipboard.writeText(report);$("copy").textContent="Copied";});$("download").addEventListener("click",()=>{if(!report)build();const a=document.createElement("a"),u=URL.createObjectURL(new Blob([report],{type:"text/markdown"}));a.href=u;a.download="bug-report.md";a.click();URL.revokeObjectURL(u);});build();}

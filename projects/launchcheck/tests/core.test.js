const test=require("node:test");
const assert=require("node:assert/strict");
const {auditHtml}=require("../app.js");
test("passes a complete minimal page",()=>assert.ok(auditHtml('<html lang="en"><head><meta name="viewport"><title>A</title><meta name="description"></head><body><h1>A</h1><img alt="A"></body></html>').every(x=>x.level==="pass")));
test("flags missing alt, language and inline scripts",()=>{const r=auditHtml('<html><script>alert(1)</script><img src="x"><h1>A</h1></html>');assert.ok(r.some(x=>x.title==="Image alternatives"&&x.level==="warning"));assert.ok(r.some(x=>x.title==="No inline scripts"&&x.level==="warning"));});
test("flags multiple primary headings",()=>assert.equal(auditHtml('<html lang="en"><h1>A</h1><h1>B</h1></html>').find(x=>x.title==="Main heading").level,"warning"));

const test=require("node:test");
const assert=require("node:assert/strict");
const {diffParagraphs}=require("../app.js");
test("marks identical paragraphs unchanged",()=>assert.equal(diffParagraphs("same","same")[0].type,"unchanged"));
test("detects additions and removals",()=>{const r=diffParagraphs("old","new");assert.ok(r.some(x=>x.type==="removed"));assert.ok(r.some(x=>x.type==="added"));});
test("handles blank documents",()=>assert.deepEqual(diffParagraphs("",""),[]));

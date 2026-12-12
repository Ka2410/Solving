const test=require("node:test");
const assert=require("node:assert/strict");
const {diffParagraphs}=require("../app.js");
test("marks identical paragraphs unchanged",()=>assert.equal(diffParagraphs("same","same")[0].type,"unchanged"));
test("detects additions and removals with stable paragraph alignment",()=>{const r=diffParagraphs("first\n\nold middle\n\nlast","first\n\nnew middle\n\nlast");assert.ok(r.some(x=>x.type==="removed"&&x.text==="old middle"));assert.ok(r.some(x=>x.type==="added"&&x.text==="new middle"));assert.equal(r.filter(x=>x.type==="unchanged").length,2);});
test("handles blank documents",()=>assert.deepEqual(diffParagraphs("",""),[]));
test("rejects excessively large paragraph sets",()=>assert.throws(()=>diffParagraphs(Array(301).fill("x").join("\n\n"),""),/300 paragraphs/));

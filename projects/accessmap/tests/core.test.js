const test=require("node:test");
const assert=require("node:assert/strict");
const {inspectAccessibility}=require("../app.js");
test("detects image without alt and unnamed button",()=>{const r=inspectAccessibility('<html lang="en"><img src="x"><button></button></html>');assert.equal(r.find(x=>x.title==="Image text alternatives").status,"review");assert.equal(r.find(x=>x.title==="Button names").status,"review");});
test("passes labelled input and named button",()=>{const r=inspectAccessibility('<html lang="en"><h1>A</h1><button>Save</button><input id="x"><label for="x">Name</label><img alt="">');assert.equal(r.find(x=>x.title==="Form control labels").status,"pass");});
test("detects skipped heading levels",()=>assert.equal(inspectAccessibility('<html lang="en"><h1>A</h1><h3>B</h3>').find(x=>x.title==="Heading sequence").status,"review"));

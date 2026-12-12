const test=require("node:test");
const assert=require("node:assert/strict");
const {compareOpenApi,safeCompare}=require("../app.js");
test("detects removed paths and operations",()=>{const r=compareOpenApi({paths:{"/a":{get:{}}}},{paths:{}});assert.equal(r[0].message,"Path removed");});
test("detects optional parameter becoming required",()=>{const r=compareOpenApi({paths:{"/a":{get:{parameters:[{name:"q",in:"query"}]}}}},{paths:{"/a":{get:{parameters:[{name:"q",in:"query",required:true}]}}}});assert.match(r[0].message,/became required/);});
test("detects removed request properties",()=>{const r=compareOpenApi({paths:{"/a":{post:{requestBody:{content:{"application/json":{schema:{properties:{name:{type:"string"}}}}}}}}}},{paths:{"/a":{post:{requestBody:{content:{"application/json":{schema:{properties:{}}}}}}}}});assert.match(r[0].message,/property removed/);});

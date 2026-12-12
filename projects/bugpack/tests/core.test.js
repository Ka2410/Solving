const test=require("node:test");
const assert=require("node:assert/strict");
const {redactSecrets,buildReport,findSecretWarnings}=require("../app.js");
test("redacts bearer tokens, key values and emails",()=>{const r=redactSecrets("Authorization: Bearer abc123 api_key=secret123 user@example.com");assert.match(r,/\[REDACTED\]/);assert.doesNotMatch(r,/abc123|secret123|user@example.com/);});
test("keeps ordinary logs readable",()=>assert.equal(redactSecrets("server started"),"server started"));
test("report includes reproducibility context and warning",()=>{const r=buildReport({title:"Crash",steps:"Click save",logs:"ok"});assert.match(r,/Steps to reproduce/);assert.match(r,/Automated redaction is heuristic/);});

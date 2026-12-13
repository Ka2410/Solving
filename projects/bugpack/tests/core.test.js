const test=require("node:test");
const assert=require("node:assert/strict");
const {redactSecrets,buildReport,findSecretWarnings}=require("../app.js");
test("redacts bearer tokens, key values and emails",()=>{const r=redactSecrets("Authorization: Bearer abc123 api_key=secret123 user@example.com");assert.match(r,/\[REDACTED\]/);assert.doesNotMatch(r,/abc123|secret123|user@example.com/);});
test("keeps ordinary logs readable",()=>assert.equal(redactSecrets("server started"),"server started"));
test("report includes reproducibility context and warning",()=>{const r=buildReport({title:"Crash",steps:"Click save",logs:"ok"});assert.match(r,/Steps to reproduce/);assert.match(r,/Automated redaction is heuristic/);});
test("redacts JSON-quoted keys and their values",()=>{const r=redactSecrets('{"password": "hunter2", "api_key":"sk-live-123"}');assert.doesNotMatch(r,/hunter2|sk-live-123/);assert.match(r,/\[REDACTED\]/);assert.equal(r.match(/password/g).length,1);});
test("redacts credentials embedded in URLs",()=>{const r=redactSecrets("fetch https://admin:s3cr3t@example.com/hook failed");assert.doesNotMatch(r,/s3cr3t/);assert.match(r,/https:\/\/admin:\[REDACTED\]@example\.com/);});
test("warns about quoted keys and URL credentials",()=>{assert.equal(findSecretWarnings('{"password":"x"}'),1);assert.equal(findSecretWarnings("https://u:p@h"),1);});

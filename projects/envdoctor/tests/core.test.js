const test=require("node:test");
const assert=require("node:assert/strict");
const {analyzeEnvironment}=require("../app.js");
test("detects outdated Node version",()=>assert.equal(analyzeEnvironment("node v18.17.0")[0].level,"warning"));
test("detects occupied port without suggesting destructive action",()=>assert.match(analyzeEnvironment("Error: EADDRINUSE port 3000")[0].detail,/before stopping/));
test("detects missing executable and dependency conflict",()=>{const r=analyzeEnvironment("command not found\nnpm ERR! ERESOLVE");assert.ok(r.length>=2);});
test("handles empty input",()=>assert.equal(analyzeEnvironment("")[0].level,"info"));

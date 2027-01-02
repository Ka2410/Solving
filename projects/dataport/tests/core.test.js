const test=require("node:test");
const assert=require("node:assert/strict");
const {parseCsv,toCsv,convertData}=require("../app.js");
test("parses quoted commas and escaped quotes",()=>assert.deepEqual(parseCsv('name,note\nAda,"hello, world"\nLin,"say ""hi"""'),[{name:"Ada",note:"hello, world"},{name:"Lin",note:'say "hi"'}]));
test("rejects unclosed quoted fields",()=>assert.throws(()=>parseCsv('a\n"broken'),/Unclosed/));
test("rejects malformed quotes and extra row cells instead of dropping data",()=>{
  assert.throws(()=>parseCsv('a\n"closed"tail'),/Unexpected text/);
  assert.throws(()=>parseCsv('a\nvalue,extra'),/expected 1/);
});
test("exports CSV with proper quoting",()=>assert.equal(toCsv([{a:"x,y",b:'say "hi"'}]),'a,b\r\n"x,y","say ""hi"""'));
test("converts both directions",()=>assert.equal(JSON.parse(convertData("csv-json","a\n1"))[0].a,"1"));
test("exports missing fields as empty even when a prototype has that name",()=>{
  const records=JSON.parse('[{"toString":"literal"},{}]');
  assert.equal(toCsv(records),'toString\r\nliteral\r\n');
});

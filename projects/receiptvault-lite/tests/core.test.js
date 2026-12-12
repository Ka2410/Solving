const test=require("node:test");
const assert=require("node:assert/strict");
const {validateRecord,encryptRecords}=require("../app.js");
test("validates required item and warranty dates",()=>{assert.throws(()=>validateRecord({}),/required/);assert.throws(()=>validateRecord({item:"A",date:"2026-02-01",warranty:"2026-01-01"}),/before purchase/);});
test("normalizes valid record fields",()=>assert.deepEqual(validateRecord({item:"  Cable ",store:" Shop "}),{item:"Cable",store:"Shop",date:"",warranty:"",notes:""}));

const test=require("node:test");
const assert=require("node:assert/strict");
const {createManifest,verifyManifest}=require("../app.js");
test("manifest records SHA-256 and size",async()=>{const f=new Blob(["hello"]);Object.defineProperties(f,{name:{value:"hello.txt"},lastModified:{value:1}});const m=await createManifest([f]);assert.equal(m.entries[0].sha256,"2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824");});
test("missing files are reported",async()=>{const r=await verifyManifest({entries:[{name:"lost",sha256:"x",size:1}]},[]);assert.equal(r[0].status,"missing");});
test("tampered bytes mismatch",async()=>{const a=new Blob(["original"]);Object.defineProperties(a,{name:{value:"x"},lastModified:{value:1}});const m=await createManifest([a]);const b=new Blob(["changed"]);Object.defineProperty(b,"name",{value:"x"});const r=await verifyManifest(m,[b]);assert.equal(r[0].status,"mismatch");});

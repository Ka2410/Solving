const test=require("node:test");
const assert=require("node:assert/strict");
const {createRunbook,completeTask}=require("../app.js");
test("creates tasks from non-empty lines",()=>{const r=createRunbook({title:"Outage",items:"Check alerts\n\nReview deploys",now:"2026-01-01T00:00:00Z"});assert.equal(r.tasks.length,2);});
test("requires title and checklist",()=>{assert.throws(()=>createRunbook({items:"x"}),/title/);assert.throws(()=>createRunbook({title:"x",items:""}),/at least one/);});
test("marks runbook complete after all tasks",()=>{const r=createRunbook({title:"x",items:"a\nb"});completeTask(r,1);completeTask(r,2);assert.equal(r.status,"completed");});

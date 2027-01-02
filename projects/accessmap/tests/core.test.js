const test=require("node:test");
const assert=require("node:assert/strict");
const {inspectAccessibility}=require("../app.js");
const finding=(html,title)=>inspectAccessibility(html).find(item=>item.title===title);
test("detects image without alt and unnamed button",()=>{
  const html='<html lang="en"><head><title>Page</title></head><h1>Page</h1><img src="x"><button></button></html>';
  assert.equal(finding(html,"Image text alternatives").status,"review");
  assert.equal(finding(html,"Button names").status,"review");
});
test("passes labelled input and named button",()=>{
  const html='<html lang="en"><head><title>Page</title></head><h1>A</h1><button>Save</button><input id="x"><label for="x">Name</label><img alt="">';
  assert.equal(finding(html,"Form control labels").status,"pass");
  assert.equal(finding(html,"Button names").status,"pass");
});
test("detects skipped heading levels",()=>assert.equal(finding('<html lang="en"><title>X</title><h1>A</h1><h3>B</h3>',"Heading sequence").status,"review"));
test("detects missing primary H1",()=>assert.equal(finding('<html lang="en"><title>X</title><h2>Section</h2>',"Primary page heading").status,"review"));
test("detects multiple H1 headings for human review",()=>assert.equal(finding('<html lang="en"><title>X</title><h1>A</h1><h1>B</h1>',"Primary page heading").status,"review"));
test("detects duplicate IDs",()=>assert.equal(finding('<html lang="en"><title>X</title><h1>A</h1><p id="x"></p><a id="x"></a>',"Unique element IDs").status,"review"));
test("accepts IDs containing regex punctuation without crashing",()=>assert.equal(finding('<html lang="en"><title>X</title><h1>A</h1><input id="field[1]"><label for="field[1]">Name</label>',"Form control labels").status,"pass"));
test("detects empty language and missing document title",()=>{
  const r=inspectAccessibility('<html lang=""><h1>Page</h1>');
  assert.equal(r.find(x=>x.title==="Page language").status,"review");
  assert.equal(r.find(x=>x.title==="Document title").status,"review");
});
test("ignores non-user-facing input types",()=>assert.equal(finding('<html lang="en"><title>X</title><h1>A</h1><input type="hidden">',"Form control labels").status,"pass"));
test("accepts aria-labelled controls",()=>assert.equal(finding('<html lang="en"><title>X</title><h1>A</h1><textarea aria-label="Notes"></textarea>',"Form control labels").status,"pass"));

test("detects dangling label and ARIA ID references",()=>{
  const html='<html lang="en"><title>X</title><h1>A</h1><label for="missing">Name</label><button aria-labelledby="missing another">Save</button>';
  assert.equal(finding(html,"ID reference targets").status,"review");
});
test("accepts existing label and multi-token ARIA references",()=>{
  const html='<html lang="en"><title>X</title><h1>A</h1><span id="label">Name</span><span id="hint">Help</span><label for="field">Name</label><input id="field" aria-labelledby="label" aria-describedby="hint"><button aria-controls="field">Toggle</button>';
  assert.equal(finding(html,"ID reference targets").status,"pass");
});
test("checks ARIA ID references without treating URL fragments as IDREFs",()=>{
  const html='<html lang="en"><title>X</title><h1>A</h1><a href="#section">Jump</a><section id="section">Content</section>';
  assert.equal(finding(html,"ID reference targets").status,"pass");
});

test("accepts a form control implicitly labelled by a wrapping label",()=>{
  const html='<html lang="en"><title>X</title><h1>A</h1><label>Email address <input type="email"></label>';
  assert.equal(finding(html,"Form control labels").status,"pass");
});
test("does not treat a control after a closed label as implicitly labelled",()=>{
  const html='<html lang="en"><title>X</title><h1>A</h1><label>Name</label><input id="orphan">';
  assert.equal(finding(html,"Form control labels").status,"review");
});

test("accepts an image submit control with non-empty alternative text",()=>{
  const html='<html lang="en"><title>X</title><h1>A</h1><input type="image" src="send.png" alt="Send form">';
  assert.equal(finding(html,"Form control labels").status,"pass");
});
test("flags image submit controls with missing or empty alternative text",()=>{
  for(const input of ['<input type="image" src="send.png">','<input type="image" src="send.png" alt="">']){
    const html='<html lang="en"><title>X</title><h1>A</h1>'+input;
    assert.equal(finding(html,"Form control labels").status,"review");
  }
});
test("accepts an image submit control with an explicit accessible label",()=>{
  const html='<html lang="en"><title>X</title><h1>A</h1><input type="image" src="send.png" aria-label="Send form">';
  assert.equal(finding(html,"Form control labels").status,"pass");
});

test("ignores HTML-looking examples inside comments",()=>{
  const html='<!-- <img src="x"><button></button> --><html lang="en"><title>X</title><h1>Page</h1>';
  assert.equal(finding(html,"Image text alternatives").status,"pass");
  assert.equal(finding(html,"Button names").status,"pass");
});
test("ignores HTML-looking strings inside script and style blocks",()=>{
  const html='<html lang="en"><title>X</title><h1>Page</h1><script>const example = "<img src=x><button>";</script><style>.x::before{content:"<input>";}</style>';
  assert.equal(finding(html,"Image text alternatives").status,"pass");
  assert.equal(finding(html,"Button names").status,"pass");
  assert.equal(finding(html,"Form control labels").status,"pass");
});
test("still inspects real markup surrounding ignored blocks",()=>{
  const html='<!-- <img> --><html lang="en"><title>X</title><h1>Page</h1><script>const x="<button>";</script><img src="real.png">';
  assert.equal(finding(html,"Image text alternatives").status,"review");
});


test("does not mistake hyphenated custom elements for native HTML elements",()=>{
  const html='<html lang="en"><head><title>Page</title></head><h1>Page</h1><img-card src="x"></img-card><button-widget></button-widget><input-widget></input-widget><h1-card>Example</h1-card></html>';
  assert.equal(finding(html,"Image text alternatives").status,"pass");
  assert.equal(finding(html,"Button names").status,"pass");
  assert.equal(finding(html,"Form control labels").status,"pass");
  assert.equal(finding(html,"Heading sequence").status,"pass");
  assert.equal(finding(html,"Primary page heading").status,"pass");
  assert.equal(finding(html,"Page language").status,"pass");
  assert.equal(finding(html,"Document title").status,"pass");
});

test("does not treat data-id as a real id target",()=>{
  const html='<html lang="en"><title>Page</title><h1>Page</h1><div data-id="field"></div><label for="field">Name</label>';
  assert.equal(finding(html,"ID reference targets").status,"review");
});

const {summarizeFindings}=require("../app.js");
test("summarizes all passing checks",()=>assert.deepEqual(summarizeFindings([{status:"pass"},{status:"pass"}]),{total:2,passed:2,review:0}));
test("summarizes mixed review and passing checks",()=>assert.deepEqual(summarizeFindings([{status:"pass"},{status:"review"},{status:"review"}]),{total:3,passed:1,review:2}));
test("handles empty or non-array findings",()=>{assert.deepEqual(summarizeFindings([]),{total:0,passed:0,review:0});assert.deepEqual(summarizeFindings(null),{total:0,passed:0,review:0});});

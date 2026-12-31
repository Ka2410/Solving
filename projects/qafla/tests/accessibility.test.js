const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
const css=fs.readFileSync(path.join(__dirname,"..","styles.css"),"utf8");

test("Qafla provides a keyboard skip link to the main workspace",()=>{
  assert.match(html,/<a class="skip-link" href="#main">/);
  assert.match(html,/<main class="shell" id="main" tabindex="-1">/);
});

test("skip link is revealed on keyboard focus and keeps a visible focus indicator",()=>{
  assert.match(css,/\.skip-link:focus-visible\s*\{/);
  assert.match(css,/outline:3px solid #fff/);
  assert.match(css,/#main:focus\s*\{/);
});

test("reduced-motion preference still disables smooth scrolling and transitions",()=>{
  assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
  assert.match(css,/scroll-behavior:auto!important/);
});

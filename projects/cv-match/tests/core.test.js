import test from "node:test";
import assert from "node:assert/strict";
import { tokenize, termFreq, matchCV } from "../core.js";

const JOB = [
  "Senior Frontend Engineer. Job description",
  "We are looking for a frontend engineer with 5 years experience.",
  "Responsibilities: build React components, improve accessibility, write tests.",
  "Requirements: React, TypeScript, accessibility, testing, CSS, CI pipelines.",
  "Nice to have: Arabic localization experience.",
].join("\n");

const CV = [
  "Frontend developer with 4 years experience.",
  "Built React components and CSS design systems.",
  "Wrote unit tests with Jest, worked with TypeScript.",
  "Improved page speed and localization for Arabic users.",
].join("\n");

test("الترميز يتعامل مع العربية والإنجليزية ويستبعد الكلمات الدالة والأرقام", () => {
  const t = tokenize("في React و CSS سنة 2026");
  assert.ok(t.includes("react"));
  assert.ok(t.includes("css"));
  assert.ok(!t.includes("في"));
  assert.ok(!t.includes("و"));
  assert.ok(!t.includes("2026"));
});

test("الترميز يفصل علامات الترقيم عن الكلمات", () => {
  const t = tokenize("TypeScript. experience, testing;");
  assert.ok(t.includes("typescript"));
  assert.ok(t.includes("experience"));
  assert.ok(!t.includes("typescript."));
});

test("التكرار يحسب", () => {
  const f = termFreq("react react css");
  assert.equal(f.get("react"), 2);
  assert.equal(f.get("css"), 1);
});

test("مطابقة تعطي نتيجة بين 0 و100 وتصنف المفقود بالتكرار", () => {
  const r = matchCV({ cvText: CV, jobText: JOB });
  assert.ok(r.score >= 0 && r.score <= 100);
  assert.ok(r.missing.length > 0);
  assert.ok(r.matched.length > 0);
  const cvTokens = new Set(tokenize(CV));
  assert.ok(r.missing.every((m) => !cvTokens.has(m.term)));
  for (let i = 1; i < r.missing.length; i++) {
    assert.ok(r.missing[i - 1].jobCount >= r.missing[i].jobCount);
  }
});

test("سيرة مطابقة تمامًا = 100%", () => {
  const r = matchCV({ cvText: JOB, jobText: JOB });
  assert.equal(r.score, 100);
  assert.equal(r.missing.length, 0);
});

test("سيرة غريبة تمامًا = 0%", () => {
  const r = matchCV({
    cvText: "طبيب أسنان بخبرة عشر سنوات في علاج الجذور وتقويم الأسنان وتجميل الابتسامة في عيادة متخصصة بالقاهرة.",
    jobText: JOB,
  });
  assert.equal(r.score, 0);
  assert.ok(r.suggestions.length > 0);
});

test("نصوص قصيرة ترفض", () => {
  assert.throws(() => matchCV({ cvText: "قصير", jobText: JOB }));
  assert.throws(() => matchCV({ cvText: CV, jobText: "قصير" }));
  assert.throws(() => matchCV({ cvText: "", jobText: JOB }));
});

test("تحذير الحشو عند تكرار 8 مرات", () => {
  const stuffed = Array(10).fill("React React react React React React React React React React").join(" ") + " مع CSS وتجربة استخدام ممتازة في بناء واجهات كاملة.";
  const r = matchCV({ cvText: stuffed, jobText: JOB });
  assert.ok(r.warnings.some((w) => w.includes("حشو")));
});

test("اقتراحات محدودة وغير فارغة عند وجود نواقص", () => {
  const r = matchCV({ cvText: CV, jobText: JOB });
  assert.ok(r.suggestions.length > 0 && r.suggestions.length <= 12);
});

test("الحساب حتمي", () => {
  const a = matchCV({ cvText: CV, jobText: JOB });
  const b = matchCV({ cvText: CV, jobText: JOB });
  assert.deepEqual(a, b);
});

test("نصوص بأرقام عربية لا تكسر النتيجة", () => {
  const r = matchCV({ cvText: CV, jobText: JOB + " ١٢٣ ٤٥٦" });
  assert.ok(r.score >= 0);
});

# Organic Search & SEO Audit

## Goal
Help people discover Solving projects when searching for the problem they solve, not only by brand name. Technical SEO makes pages discoverable and understandable; it does not guarantee indexing or rankings.

## Current site architecture
- Canonical public base: https://ka2410.github.io/Solving/
- One project URL per deployable projects/<slug>/index.html.
- Gallery links directly to every deployable project.
- Build generates sitemap.xml, robots.txt, and 404.html from deployable project directories.
- Build adds canonical, Open Graph and Twitter summary metadata to project pages that contain a document head.

## Search intent required per project
1. Branded: exact product name and common spelling variants.
2. Problem-aware: the job or problem a person is trying to solve.
3. Alternative-aware: honest comparisons with existing tools and paid products.
4. Task/how-to: questions that the product genuinely answers.

For each project, record the primary audience, target language/region, one primary intent, relevant long-tail queries, competitor URLs, evidence and a content gap in RESEARCH_AND_IDEAS.md. Do not target terms unrelated to actual features. Do not create thin doorway pages or near-duplicate keyword pages.

## Per-project content checklist
- Unique descriptive HTML title, meta description and one clear H1.
- Initial HTML contains a plain-language explanation, audience, problem, key features, how it works, use cases, limitations, privacy/data handling and setup.
- Exact honest pricing/licensing/offline claims.
- Descriptive URL and canonical URL; no accidental noindex.
- Crawlable internal links with meaningful anchor text.
- Screenshots or diagrams with meaningful alt text and nearby explanatory text.
- Relevant Open Graph and Twitter metadata.
- Structured data only when supported by visible page content. Never invent ratings, reviews, prices or availability.
- Mobile usability, keyboard access, reduced-motion behavior, fast loading and clear calls to action.

## Google Search Console onboarding
1. Add the exact URL-prefix property https://ka2410.github.io/Solving/ (or a domain property if a custom domain is configured).
2. Complete one of Google's offered ownership verification methods. Do not commit private tokens or secrets.
3. Submit https://ka2410.github.io/Solving/sitemap.xml in Sitemaps.
4. Use URL Inspection for the gallery and each important project page. Request indexing where appropriate; this is a request, not a guarantee.
5. After data accumulates, review Performance by queries, pages, countries, devices, clicks, impressions, CTR and average position.
6. Improve pages where impressions exist but CTR is weak, or where relevant queries show intent mismatch.
7. Recheck coverage, sitemap errors, mobile usability and Core Web Vitals periodically.

## Verification status
- Build-time sitemap/robots/404 generation: implemented; verify through CI after changes.
- Project canonical/social metadata injection: implemented for HTML pages with a head; inspect generated output.
- Search Console ownership, sitemap submission, actual indexing, impressions, clicks and rankings: not verified. Requires account access and real Search Console data.
- Search ranking cannot be promised. Google decides crawling, indexing and ranking based on many changing signals.

## Release gate
Run all project tests, build the gallery, parse sitemap XML, verify every listed URL maps to a generated page, verify unique canonical URLs and titles, inspect broken links and metadata, and check mobile/accessibility/performance. Update this file with actual results.

## 2026-12-13 — Qafla search landing page

- Published route: /projects/qafla/ (generated from projects/qafla/index.html).
- Audience and locale: Egyptian small-shop owners, cashiers and shift supervisors; Arabic-first RTL page.
- Search intents: حساب عجز الخزنة، تسوية درج الكاشير، نموذج إغلاق وردية محل، cash drawer closeout calculator EGP، cash denomination counter Egypt.
- Initial HTML contains the H1, user problem, audience, steps, formula, privacy boundary, limitations and genuine FAQ content. The existing gallery build adds canonical, Open Graph/Twitter and WebApplication structured data.
- The page uses no external images or scripts and has a restrictive CSP. The app itself makes no network requests.
- The sitemap is generated from deployable project directories; Qafla is included automatically because its project folder contains index.html.
- Technical readiness is not evidence of indexing or ranking. Search Console access, URL inspection, indexing, impressions and rankings remain unverified.

## 2026-12-25 — Tasleem
- URL: https://ka2410.github.io/Solving/projects/tasleem/
- Intent: Arabic website project handoff checklist / محضر تسليم مشروع موقع.
- The initial HTML includes a unique title, meta description, canonical URL, Open Graph metadata, Arabic H1, workflow explanation, privacy boundary and direct project UI. No external scripts, fonts or network connections are required.
- Limitations: no Search Console access or indexing evidence was available; no ranking or indexing claim is made. Gallery build and CI remain the verification gate.


## 2026-12-31 — Per-project social preview completeness

- The gallery generator now emits project-specific Open Graph artwork and complete Twitter large-image metadata (title, description, image) using the repository-generated artwork for each slug. Existing author-supplied image tags are preserved rather than overwritten.
- This improves share-preview completeness and gives each project a distinct visual identity. It does not imply a Google ranking benefit. SVG artwork support varies across social crawlers, so representative platform rendering and raster fallbacks remain to be checked.
- Regression coverage verifies absolute image URL, card type, title and description in generated project HTML.
- Search Console ownership, sitemap submission, indexing and performance remain unverified.

# Solving Visual Design Competition

This document makes visual quality a required, evidence-based part of every product cycle. It is a working standard, not a claim that every project currently passes.

## Non-negotiable principle

Every project must look intentionally designed for its own audience and task. Shared accessibility and engineering standards are good; shared generic layouts, gradients, card grids, and hero compositions are not a product identity. The next shipped project should challenge the best existing work in both product usefulness and visual execution.

## Project design scorecard

Score each dimension 0–5 and cite a visible page, screenshot, code path, or test. Use **N/A** only with a reason.

1. **Identity and art direction:** recognizable mark, distinctive palette, audience-appropriate visual tone.
2. **Typography:** legible typefaces, clear hierarchy, deliberate line lengths, Arabic/RTL quality where relevant.
3. **Color and contrast:** coherent tokens, sufficient text/control contrast, state not conveyed by color alone.
4. **Composition:** grid, spacing, alignment, density, responsive balance, clear information hierarchy.
5. **Imagery:** useful original/local visuals or real screenshots, optimized assets, meaningful alt text, no unreliable hotlinks.
6. **Motion:** purposeful transitions and feedback, no distracting loops, reduced-motion alternative.
7. **Interaction craft:** hover, focus, pressed, disabled, loading, validation, empty, error, and success states.
8. **Responsive behavior:** deliberate narrow-phone, tablet, and desktop layouts; no overflow or clipped controls.
9. **Accessibility:** semantic structure, keyboard path, focus visibility, labels, contrast, zoom and reduced motion.
10. **Product coherence:** landing page, actual workflow, docs, and social preview describe and depict the same product.

Suggested interpretation: 0 absent/broken, 1 weak, 2 partial, 3 sound, 4 strong, 5 exceptional and evidenced. Do not total scores into a ranking unless the same reviewer has inspected every candidate under comparable conditions.

## Required design competition per daily run

- Inspect current main, contributor additions, the deployed gallery, and at least two relevant existing project pages before choosing a visual direction.
- Record which projects were actually inspected and which could not be reached.
- Choose a visual challenger: identify one concrete design weakness in the current baseline and state how the new work improves it.
- Create a project-specific identity brief before implementation: audience, emotional tone, palette rationale, type system, layout concept, mark/illustration idea, motion behavior, and responsive composition.
- Prefer original SVG/CSS illustrations, generated/local assets, and authentic product screenshots. Keep assets in the repository, optimize them, and write useful alt text. No hotlinked stock assets or invented product screenshots.
- Build actual states, not just a polished hero. The primary workflow, empty/error/success states, controls, and documentation must share the same art direction.
- For older projects, upgrade selectively when the evidence says it is more valuable than adding another product. Do not mass-restyle projects or overwrite concurrent work.
- Record before/after links or screenshots when available. If screenshots or browser testing are unavailable, say so instead of claiming visual verification.

## Design verification checklist

- [ ] Desktop and narrow mobile inspected at minimum 1440px and 360px where browser tooling is available.
- [ ] No horizontal overflow, overlapping text, clipped controls, or inaccessible menus.
- [ ] Keyboard-only path and visible focus tested.
- [ ] Contrast checked for body text, secondary text, borders, controls, and status states.
- [ ] prefers-reduced-motion disables nonessential movement without hiding information.
- [ ] Every image is local/owned/appropriately licensed, optimized, and has useful alt text (decorative images use empty alt).
- [ ] Loading, empty, invalid, error, success, and disabled states are intentional.
- [ ] No console errors or failed local assets where browser tooling is available.
- [ ] Landing page and product UI tell the same story.
- [ ] Performance cost of fonts, images, and animation is justified.

## Reporting

Every cycle's report must state:
- projects and pages inspected;
- exact design changes and files;
- palette, typography, layout, motion, and imagery decisions;
- responsive/accessibility checks actually run;
- screenshot/demo links where available;
- scorecard evidence and unresolved risks;
- the next concrete visual challenger.

Never say a project is "better than all others" without comparable evidence. Never invent user research, usability results, ratings, or design test outcomes.

## 2026-12-14 — DishCost visual challenger (source-inspected)

**Pages reviewed:** gallery source (gallery.css and scripts/build-pages.mjs); DishCost (index, styles, README and existing desktop capture); Qafla (index and styles); Arabic Rescue (index and styles). The live GitHub Pages URLs were not retrievable from the available browser/network in this run. These are source-based reviews, not live-render claims.

**Observable competitor additions:** open PR #15 documents the 2026-12-14 batch and references projects in PRs #5–#14. PR #5 visibly adds Extra Hour; PR #6 visibly adds LatePay. These are PR artifacts, not main at inspected SHA. No PR was modified or merged.

### Comparable source-based scorecards (0–5; provisional, not a ranking)

| Dimension | DishCost before | Qafla | Arabic Rescue |
|---|---:|---:|---:|
| Identity / art direction | 3 | 4 | 4 |
| Typography | 3 | 3 | 4 |
| Color / contrast | 3 | 4 | 4 |
| Composition / grid | 3 | 4 | 4 |
| Original imagery | 1 | 1 | 3 |
| Motion / reduced motion | 2 | 3 | 3 |
| Interaction states | 3 | 3 | 3 |
| Responsive source rules | 3 | 4 | 4 |
| Accessibility source evidence | 3 | 3 | 3 |
| Landing / app coherence | 4 | 4 | 4 |

Evidence: DishCost has a green/tomato/cream kitchen-ledger palette, Arabic serif display type and a dense two-column calculator, but its hero relied on a large outlined 30% watermark and had no original product illustration. Qafla uses a dark mint shift-close dashboard and denomination grid. Arabic Rescue uses a dark teal encoding-repair workspace and a before/after text motif. Scores are source/documentation judgments only; no browser audit was possible. No winner is declared.

**Strongest visual challenger:** Qafla's distinct, high-contrast tool-first composition. DishCost's weakness was a text-heavy hero without a visual explanation of the costing sequence.

**Shipped improvement:** added a locally stored original recipe-cost illustration and a responsive editorial figure to DishCost. Palette: warm paper #f7f2e7, forest #123b32, tomato #c2452e, herb #8ca88b, ingredient gold #e8b45d. Existing Arabic display serif + system UI pairing retained. Grid shifts from two columns to one at 760px. Motion is a one-time paper-sheet entrance, disabled for reduced motion. SVG is local, labeled, and has descriptive HTML alt text.

**Checks and limitations:** source guards verified the insertion anchor and local illustration path; SVG is self-contained and the page CSP allows same-origin images. Existing focus-visible styling is retained and strengthened; panel focus-within is visible. No local Node/browser runtime, real 320/390px/desktop rendering, keyboard traversal, zoom, computed contrast, or console audit was available. Existing desktop JPEG is pre-change, not an after screenshot. The existing CI workflow must provide runtime verification.

**Next challenger:** inspect new competitor PR pages after safe review, then challenge a weaker older project with a product-specific illustration and a real narrow-screen browser audit.

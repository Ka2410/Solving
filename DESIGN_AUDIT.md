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

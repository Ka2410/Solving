# Solving Design System

A shared quality bar for the repository. Individual products should feel related, not cloned.

## Brand position

Small tools. Real problems. Solving is a collection of focused software products with clear jobs, honest boundaries, privacy-conscious defaults and approachable interfaces.

## Portfolio visual language

- A near-monochrome, deep-ink canvas with stepped charcoal surfaces and low-contrast borders.
- One cool periwinkle accent for active controls and links; keep it rare and keep project accents out of the portfolio chrome.
- Clear editorial hierarchy, restrained type weights, generous section spacing and compact project cards.
- The README cover and live gallery share the same mark, palette, type tone and original product artwork.
- Prefer crisp hairline separators and small, consistent radii over bright gradients, oversized capsules or heavy shadows.
- One strong headline, one clear value proposition and one obvious next action.
- Project cards communicate the job-to-be-done, not only the technology stack.
- Each product receives its own accent palette, visual mark, layout emphasis and motion details while preserving shared accessibility standards.
- Prefer original CSS/SVG and real product captures. Label illustrative mockups honestly. Never invent customer logos, ratings or usage counts.
- The portfolio's shared language is a frame, not a template: project pages must not all reuse the same hero, two-column workspace, rounded-card composition, or generic gradient treatment.

## Project-specific art direction

Before building a project, document:
- target user and context of use;
- visual personality and one-sentence art direction;
- palette with semantic roles and contrast rationale;
- typography scale, line length, language and RTL needs;
- layout/grid concept and responsive transformations;
- original mark, illustration, diagram, or real screenshot plan;
- motion principles and reduced-motion behavior;
- states and interaction feedback.

Use locally stored, original or properly licensed visual assets. Prefer small SVG/CSS illustrations and authentic screenshots over decorative stock imagery. Never hotlink unreliable assets, invent screenshots, or use imagery that implies features the product does not have. Every informative image needs descriptive alt text.

## Typography, color and imagery

- Use a deliberate type scale, line length, spacing rhythm, and clear heading hierarchy. Use system fonts or locally bundled, openly licensed fonts with a safe fallback; do not make the interface depend on a remote font request.
- Choose colors for meaning and brand, then verify text and control contrast. Do not use color alone for status or category. Test both English and Arabic where the project supports both, including RTL layout and Arabic font fallback.
- Prefer original lightweight SVG/CSS illustration, product screenshots, or clearly licensed assets. Keep decorative art local and optimized. Never hotlink unknown images, scrape competitor artwork, or present a mockup as a real product screenshot.
- If no relevant image improves understanding, do not add stock imagery just to fill space. Show the actual workflow, output, or an honest illustration instead.

## Design competition

- Before a new design, inspect the strongest Solving examples and comparable products. Record the design reference, the user's context, and the specific improvement in the competition card. References inspire; they are not templates to copy.
- Each new product or substantial redesign should make one clear visual advance over the closest previous Solving work: stronger task hierarchy, clearer information density, better responsive behavior, more fitting identity, or more useful feedback. Name the advance and verify it at phone and desktop sizes.
- Judge the visual contest separately from the usefulness contest. Use the evidence rubric in `DESIGN_AUDIT.md`; document criterion scores, screenshots, accessibility checks, and disagreements. A visual winner is not automatically the best product.
- Animation must communicate progress, state, or affordance. Keep it brief, avoid blocking interaction, and support `prefers-reduced-motion`. Never use movement to hide content or distract from a hard workflow.
- Capture genuine before/after screenshots for visual redesigns and real project views for new products when practical. Provide descriptive alt text for meaningful images; mark decorative SVGs as decorative.

## Motion and interaction

- Micro-interactions should explain state: hover elevation, focus rings, progress transitions and inline feedback.
- Avoid motion that blocks reading or delays primary actions.
- Respect prefers-reduced-motion; all functionality must remain available without animation.
- Never use animation as the only way to communicate status.
- Motion should have a reason, duration, easing, and a non-motion fallback.

## Accessibility baseline

- Semantic landmarks, one clear page title, ordered headings, labels for every input, keyboard-operable controls and visible focus.
- Contrast should meet WCAG AA for normal text and controls.
- Responsive at narrow mobile widths without horizontal overflow.
- Use text in addition to color for warnings, success and destructive actions.
- Announce validation feedback with appropriate live regions.
- Support zoom and avoid fixed-height text containers.

## Content and discoverability

Every project should explain its audience, exact problem, primary workflow, privacy/data handling, limitations, run instructions, backup/export path, tests and contribution process. Metadata must be accurate. Social previews must show the actual product or be clearly illustrative.

## Current gallery implementation

The portfolio landing page is generated by scripts/build-pages.mjs. It uses a responsive searchable card grid, project counts derived from deployable folders, crawlable project links, Open Graph and Twitter metadata, low-key card feedback and reduced-motion handling. Original local SVG artwork gives the hero and project cards visual anchors; the art is illustrative, not a screenshot of the apps. Keep essential descriptions in the initial HTML and category/search interactions keyboard accessible. Let project interfaces keep their own audience-led visual identities.

## Release gate

Do not call a project polished because its colors look good. Test the main workflow, empty state, invalid input, success feedback, mobile layout, keyboard path, reduced motion, data export and documented limitations. Review the visual hierarchy at a narrow phone width and a wide desktop width; make sure custom fonts and images failing to load do not break the task. Use `DESIGN_AUDIT.md` for comparable evidence.

## 2026-12-14 visual implementation note: DishCost

DishCost now uses a local editorial cost-sheet illustration instead of relying on a text-only hero or external stock. Its art direction is kitchen-paper: warm paper, forest-green calculation ink, tomato-red pricing cue, herb and ingredient-gold segments. The figure explains the actual progression from ingredient weights to per-serving cost and suggested price. It is specific to DishCost and must not be reused as a portfolio-wide template. At 760px the figure moves below the copy; it remains fluid at 380px. Entrance motion is nonessential and disabled for reduced-motion users. Existing local/system Arabic-capable fonts remain. The image is self-hosted with descriptive alternative text.

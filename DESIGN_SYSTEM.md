

## 2026-12-15 project identity note: BillSplit

BillSplit uses a receipt-ledger direction rather than the portfolio's dark dashboard language. The warm paper canvas frames an ink-blue settlement receipt; a restrained vermilion rule marks the editorial hierarchy, and serif display type distinguishes the headline from tabular numeric inputs. The input sheet and final split are intentionally different surfaces so the financial answer reads as the artifact, not another form card. The responsive layout stacks the receipt after the entry sheet on compact screens. No remote fonts or imagery are required. Existing controls and calculation behavior remain intact.


## 2026-12-16 project identity note: ContrastLab keyboard layer

ContrastLab retains its dark forest-green workbench and pale live-preview surface. The visual language remains deliberately technical: compact uppercase step labels, monospace color values, and a live specimen rather than decorative illustration. A warm amber focus ring is used as a high-salience interaction accent, distinct from the green pass-state color. A skip link gives keyboard users a direct route to the checker without changing the two-column desktop / single-column mobile composition. No external assets, fonts, scripts, or network calls were introduced.


## 2026-12-17 project identity note: AccessMap

AccessMap now uses a technical field-notebook language rather than a generic dark SaaS panel: warm paper, ink typography, blueprint blue for the inspection action, orange for review-needed findings, and teal for checks passed. A restrained CSS coordinate grid and registration-stamp motif provide local product-specific art without an image dependency. The hero uses a system serif display face; code and compact metadata use system monospace. The page is staged as source input → inspection → findings. Existing status classes drive the REVIEW/PASSED labels, so meaning is not conveyed by color alone. Mobile layouts collapse the stamp and findings grid; reduced-motion removes reveal and control transitions. The local-only CSP and all application logic remain unchanged.


## 2026-12-18 project identity note: Butagaz-EG

Butagaz uses a household kitchen-utility editorial language, not a generic SaaS dashboard: warm enamel cream, dark stove-ink, burner copper, and a restrained energy-teal. A serif display face emphasizes the Arabic product name and monthly household-cost result; system UI remains for labels, while monospace tabular numerals clarify editable prices and weights. The input ledger is visually separated from the comparison table, and the monthly estimate is the primary output. No illustration or stock imagery is used because the task is numeric and trust-sensitive. Compact layouts stack fields below 680px and tighten the comparison table at 360px. Motion is limited to input feedback and is disabled for reduced-motion preferences. A strict local-only CSP permits only the page's local module and stylesheet; all network connections remain denied.


## 2026-12-19 project identity note: BankStep

BankStep now uses a private complaint-dossier direction: warm case-paper, navy ink, a restrained rust review marker, a serif document heading and a monospace memo preview. The form reads as the record-taking sheet while the preview reads as the exportable case note. A small CSS docket stamp supplies a product-specific mark without an image dependency. The responsive form-to-memo flow stacks below 780px, fields and actions become single-column below 500px, and print styles preserve the memo while removing editing chrome. Focus-visible and reduced-motion rules remain explicit. Local-only application logic, official-source links and CSP are preserved.


## 2026-12-25 — Gallery keyboard entry and focus polish

The generated gallery had visible focus rules for hero actions, filter controls and project links, but no skip-to-content route; the brand and footer links also relied on browser-default focus treatment. CopyClean and the three newly merged tools (Basma EXIF, Bitaqati and Maqadi) use explicit skip links, making this a concrete gallery-level gap rather than a speculative restyle. Added a visually-hidden-until-focused skip link before the wrapper, a stable `main#main` target, and consistent focus-visible treatment for the brand and footer links. The skip control uses the gallery's existing accent and no new assets. Existing card composition, hue tokens, project order, search/filter behavior, SEO metadata, and project-specific identities are unchanged. Keyboard path is structurally supported: focus first link → activate Skip to projects → main target. No live screenshot, browser keyboard traversal, zoom, computed contrast, or mobile overflow measurement was available in this run.


## 2026-12-26 — AccessMap label semantics

AccessMap's source-snapshot form-name heuristic recognizes both explicit `<label for="id">` associations and implicit wrapping labels such as `<label>Email <input></label>`. This prevents a common valid HTML pattern from being reported as unlabeled. It remains a lightweight regex heuristic: it does not replace parsing a browser DOM or testing the rendered accessible name. Regression fixtures cover wrapped and orphan controls.


## 2026-12-27 — Qafla count completeness

Qafla keeps its dark green cash-counter identity, mint action color and tabular EGP figures. A compact native progress indicator sits directly below the denomination grid. Its unit is the number of denomination rows with an entered quantity, not the monetary total. Explicit zero is a reviewed entry; blank remains unreviewed. The progress bar is labeled and paired with visible count text, so meaning does not depend on the color fill. It follows the existing responsive column and spacing rules, adds no imagery or network dependency, and uses no motion. The semantic choice follows MDN's native `<progress>` guidance (checked 2026-12-27): https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/progress .


## 2026-12-28 — Qafla denomination state language

Qafla's denomination grid now has two explicit row states: pending review uses a muted amber border/surface and the visible text “لم تُراجع”; entered review uses a forest-green border/surface and “تمت المراجعة”. An explicit zero counts as reviewed, matching the calculator's closeout rule. The aggregate progress panel mirrors the same pending/complete distinction, with mint retained for completion and amber reserved for incomplete work. The row state is rendered as actual text, not a pseudo-element or color-only cue. Grid columns, type scale, tabular figures, dark forest palette, no-image approach, and local-only CSP remain unchanged. No motion was added; existing reduced-motion rules disable transitions. This is a state-design extension, not a new product template.


## 2026-12-29 — Catalog count integrity

The README's gallery shortcut must use the count derived from deployable project entry points, not a stale manually typed number. On this review, the complete recursive Git tree contained 127 `projects/*/index.html` routes and the nine README category totals summed to 127. The shared product UI design system is unchanged; this entry records a repository-wide catalog consistency rule rather than introducing visual tokens.


## AccessMap results hierarchy (2026-12-30)

Use a restrained summary strip before detailed findings when a scan produces multiple independent checks. Keep the total, passed count, and review count as visible text; pair the count with a native labelled `progress` element. Do not imply severity, safety, or conformance from a simple pass/review ratio. Reuse AccessMap's paper, ink, teal and orange tokens; collapse the summary to one column at the existing narrow breakpoint. Avoid introducing decorative imagery or motion for static analysis status.


## 2026-12-31 — Qafla keyboard entry

Qafla keeps its deep forest, mint and warm cash-review palette, dense denomination grid and tabular EGP figures. A small Arabic skip link now appears only when keyboard-focused and jumps directly to the shift workspace. The target is programmatically focusable and receives a mint focus outline. This adds no layout space when idle, no images, no dependencies, no network calls and no new motion. The existing reduced-motion rule continues to disable smooth scrolling and transitions.


## 2027-01-01 — PackValue comparability warning

PackValue retains its warm cream, ink-green and orange shopping-ledger identity. A mixed-count-unit state uses a restrained amber warning surface, distinct from the green winner treatment. In that state, offer prices appear individually with their own unit labels and without ranking bars or a winner badge. The warning is bilingual and text-led; no motion or external assets are introduced. This is a product-specific state extension, not a shared dashboard template.

## 2027-01-01 — Utility layouts

The shared utility kit supports ledger, console, timeline and card compositions. Each project supplies its own fields, calculation, original mark and accent. Keep inputs labeled, preserve visible keyboard focus, avoid network access, and invalidate reports when inputs change. Layout and accessibility checks require a rendered browser review before making visual quality claims.

## 2027-01-02 — Calendar Exception Review

Use an indigo calendar timeline, warm paper inputs and amber markers for structural changes. The paired source panels follow the before/after task. The original timeline illustration depicts a missing exception. Keep literal property values readable in left-to-right text areas within the Arabic interface. At narrow widths the panels stack. Focus outlines and reduced-motion rules remain explicit.

## 2027-01-02 — Recipe tag labels

Use sage ink, cream label sheets and a restrained accent for duplicate counts. The original label illustration identifies the task. Stack input and results on small screens, keep JSON readable left-to-right within the Arabic interface, and retain visible focus and reduced-motion rules. The review and download states explain when results are current.

## 2027-01-02 — Idaha

Use restrained amber for light and slate for the room diagram. Keep calculation assumptions visible, preserve RTL labels and support print and reduced motion.

## 2027-01-02 — Settlement paths

Use slate for the working surface, teal for a direct route and amber for the alternative. Keep signed balances separate from path differences, with paired inputs stacking on narrow screens. Preserve visible focus and text-based result states.

## 2027-01-02 — Movie parts

Use slate film frames with amber outlines for missing sequence numbers. Keep actual paths readable left-to-right and show findings as text. Preserve visible focus and reduced-motion rules.

## 2027-01-02 — Spreadsheet intake

Use forest green and pale paper for local file inspection. Keep the byte-signature illustration separate from textual findings. Preserve focus visibility and reduced-motion rules.

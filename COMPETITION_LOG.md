

## 2026-12-25 — Gallery skip navigation and focus treatment

- Start-of-run `main`: `9d9ecb2b9e1277545423028a02b8a96d5c2eca49`; recent commits added three reviewed products (Basma EXIF, Bitaqati, Maqadi) and a documentation/review update. Recursive tree completed with 1,270 entries. Open PRs #36, #34, #32 and #25 remain contributor-owned and untouched.
- Source pages reviewed: generated gallery, Qafla, CopyClean, Basma EXIF, Bitaqati and Maqadi. Live gallery and deployed Qafla/BillSplit URL attempts were inaccessible to the page reader; no live visual inspection or screenshot is claimed.
- Found a specific gallery-level keyboard gap: cards and controls had focus styling, but the generated page had no skip-to-main link and the brand/footer links lacked explicit focus-visible treatment. CopyClean and all three recent merged tools already use skip links.
- Shipped in `scripts/build-pages.mjs`: a focus-revealed “Skip to projects” link, `main#main` target, and explicit focus-visible treatment for brand/footer links. Existing gallery layout, project art, search/filter, category counts, metadata, sitemap and product pages remain unchanged.
- Source checks: exact generator anchors matched current source; skip link target and main id are emitted together; focus styles use existing accent; hidden skip link is fixed/translated so it does not shift layout; responsive breakpoints and reduced-motion rule remain. Browser keyboard, zoom, contrast calculation, 320/390/1440px rendering, console and screenshot checks unavailable.
- Next challenger: Maqadi narrow-screen seating board, subject to actual deployed browser inspection.

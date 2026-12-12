# Search visibility standards

Search optimization should make each project easier for a person and a crawler to understand. It cannot guarantee indexing, traffic, or a specific Google ranking.

## Per-project checklist

1. Give each project a distinct, concise `<title>` in the same language as its main page content.
2. Write a unique meta description that says what the tool does, who it helps, and its most useful constraint. Do not stuff repeated keywords into it.
3. Keep the main problem and task in real HTML text and the primary `<h1>`. Explain limitations and what the app does with user data.
4. Use a stable project URL and keep the card, README table, and project page linked with descriptive anchor text.
5. Keep `lang`, the mobile viewport, accessible labels, and a working static HTML entry point.
6. Add useful source links for changing or high-impact claims. Date region-specific guidance.

## What the site builder adds

`scripts/build-pages.mjs` builds one static gallery from folders with `index.html`. It adds project-specific canonical URLs, Open Graph and Twitter metadata, a factual `WebApplication` JSON-LD description, a crawlable gallery link, `robots.txt`, and an XML sitemap. It does not add ratings, reviews, prices, search-volume claims, or other invented data.

The title and description remain in the app HTML so the project is understandable when opened directly. The root README, each project README, and the gallery link to the project with descriptive text.

## Check before release

- Run the project and site-builder test suites.
- Build the site and inspect the generated `dist/index.html`, project page head, `dist/robots.txt`, and `dist/sitemap.xml`.
- After deployment, check HTTP status and canonical URLs for the gallery and project pages.
- Use the site's Search Console property, if one is configured, to request indexing and review real crawl/indexing reports. A sitemap is a discovery hint, not a promise of indexing.

Google's guidance prioritizes helpful, reliable, people-first pages and recommends clear, unique titles, descriptive links, and sitemaps for discovery. See [Google Search Essentials](https://developers.google.com/search/docs/essentials) and the [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide).

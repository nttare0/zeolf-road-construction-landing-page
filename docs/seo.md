# Search: what is where

Everything a search engine reads comes from **one editable file**:
`src/config/seo.json`. Edit that, run `npm run build` (or `npm run seo`), and the
sitemap, the canonical tags and the structured data all follow.

## Adding a page

1. Add it to `pages` in `src/config/seo.json`:

   ```json
   {
     "path": "/contact",
     "title": "Contact — Zeolf | Road Construction, Kigali",
     "description": "One or two sentences. This is the snippet under the link.",
     "lastmod": "2026-12-02",
     "changefreq": "yearly",
     "priority": "0.6"
   }
   ```

   `lastmod` is the date the **content** changed, not the build date. Leave it
   alone on deploys that only touch code, or the sitemap starts lying about how
   fresh the page is.

2. Make `src/App.tsx` able to render it. The site has no router; pages are picked
   by pathname, so add the branch next to the existing `/products` check.

`npm run seo:check` fails if the two disagree — a page in the JSON that nothing
can render, a path in `App.tsx` with no sitemap entry, or a sitemap left stale.
That check is part of `npm run build`.

## What gets emitted

| File | Written by | Purpose |
| --- | --- | --- |
| `public/sitemap.xml` | `scripts/build-seo.py` | The list of pages. Generated — do not hand-edit. |
| `public/robots.txt` | `scripts/build-seo.py` | Crawl rules and the sitemap URL. Generated. |
| `<head>` at build | `index.html` | Static title, description, canonical, Open Graph, Twitter card, organisation JSON-LD. |
| `<head>` at runtime | `src/lib/head.ts` | Per-page title, description, canonical, social card and JSON-LD. |

The static head in `index.html` describes the homepage. `/products` rewrites the
per-page tags on mount. Every tag the runtime writes is marked `data-seo`, and
the static ones are marked too, so a page updates them in place rather than
leaving two canonicals in one document. If you add a tag to the runtime, mark it.

## Structured data

Built in `src/lib/schema.ts`:

- `LocalBusiness` — name, address, phone, email, area served, the catalogue.
- `WebSite` / `CollectionPage` — one per page, tied to the organisation.
- `Product` ×5 — name, description, image, the spec table as `additionalProperty`.
  **No price and no currency**: the products are quoted on volume and haulage, and
  a number here would be a guess that contradicts the page.
- `BreadcrumbList` — homepage → current page.
- `FAQPage` — the five questions on `/products`. Their answer text is visible on
  the page on purpose; FAQ markup describing text the page does not show is not
  eligible for a rich result.

## The 404 page

Unknown URLs are served by `dist/404.html`, which Vercel answers with a real 404
status. It renders the same bundle as `index.html`, so `NotFoundPage` gets a
normal React page in the browser rather than a bare server error.

It is a second Vite entry (`vite.config.ts`), so if you change the body of
`index.html` — the script tag, the root div — mirror it there. Add a third page
and the same applies; the difference is that the others get a `vercel.json`
rewrite and this one is chosen by the host.

It is marked `noindex, follow` at runtime and in the static file: a dead URL must
not become a page search engines keep.

## After a deploy

- Submit the sitemap once in Google Search Console and Bing Webmaster Tools.
- `https://zeolf-test-road.vercel.app/robots.txt` and `/sitemap.xml` should both return
  200. If `/products` is rewritten by `vercel.json` before the filesystem is
  checked, that order matters — filesystem first, then the rewrite.
- Google accepts either. Other crawlers and link unfurls (Slack, WhatsApp, X) do
  not run the bundle, which is why the head is also static and the `<noscript>`
  body carries the facts.

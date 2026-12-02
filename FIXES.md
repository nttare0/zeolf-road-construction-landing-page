# Zeolf landing page — suggested fixes, from the installed skills + a live audit

**Date:** 2026-12-02 · **Branch:** `arena/be540423-zeolf-road-construction-landin`
**Target:** the Vite/React marketing site in this repo (rendered at `localhost:5173`).

## Verdict

The craft is high — tokens, `prefers-reduced-motion` handling, real tab semantics,
a documented "no fake photo" decision. What it is missing is **commercial
intent and a self-owned design language**. Right now it is a careful
reproduction of an Apple product page for a Rwandan road-materials supplier: the
centred eyebrow/headline/paragraph hero, SF Pro + `#0071e3`, uppercase micro-labels,
and a photo of a highway interchange that isn't Zeolf's. Hallmark's own linter
scores the source **245 fails / 12 warns**, and the mobile conversion path is
missing its primary button.

| Skill | Verdict on this site |
|---|---|
| **Hallmark** | Fails the slop gates: 5 eyebrow-before-H2 patterns, 18 uppercase tracked micro-labels, centred hero, pure-white tints, dash-heavy copy. House-style gates (CSS "stamp", theme tokens) are N/A and were ignored. |
| **Impeccable** | Strong motion/typography *discipline*, weak *system*: 236 hardcoded hex literals bypassing the token layer; 16 font sizes from 9→80px; body set at 13px. |
| **Ponytail** | Over-built: 4 animation libraries for one page, 629 kB single JS chunk, 32 MB of unreferenced PNG masters shipped in `public/`. |
| **/taste** | The inferred DNA is "macOS marketing page", not "road builder". Nothing on screen is specifically Zeolf's except the copy. |
| **Humanizer** | Copy is better than typical AI output (concrete numbers, no "elevate/unlock"), but 4 em-dashes, fragment stacks and repeated triad structure survive. |
| **Diagram Design** | The cross-section is the best idea on the page and the weakest execution: a label is clipped, labels sit *inside* the bands they name, and there are three competing numbering systems. |
| **Scrapling / last30days** | Installed, but egress from this sandbox is limited to GitHub/npm/PyPI, so live competitor scraping wasn't possible. Research used web search instead. |
| **REA** | Not applicable — binary reverse-engineering; nothing here is a compiled target. |

## How this was produced

- Rendered the real site in Playwright (Chromium 158) at 1440/834/390 with
  scrolling, screenshots, console capture, and a reduced-motion pass.
- Ran **Hallmark's `sloplint.mjs`** on `src/`: `node .claude/skills/hallmark/scripts/sloplint.mjs src --genre editorial --scope page --json`.
- Re-measured the two things a linter gets wrong by hand: caption contrast from
  rendered pixels (18:1 — **passes**, my initial heuristic was wrong) and the h1's
  accessible name (`sr-only` copy + `aria-hidden` visual words — **correct**).
- Read the source for each finding, so every item below has a `file:line`.
- Reproduce the browser half any time with `python3 scripts/design-audit.py`
  (screenshots land in `.audit/`).

---

## P0 — fix before this page is used to win work

### 1. Mobile has no visible primary CTA

`src/components/Navbar.tsx:70` — the quote button is `hidden … sm:inline-flex`, so
below 640px the only conversion path is inside the hamburger. The hero's own CTA
sits in a callout *under* the photo, roughly one and a half screens down at 390px.

**Why it matters:** a primary CTA above the fold on mobile is present on only
**59%** of pages and is described as the single most common mobile conversion
blocker; 41% of pages put the CTA below the mobile fold
([roast.page](https://roast.page/stats/hero-section-statistics)). Sticky mobile
CTAs lift conversion 9–15% ([cited here](https://logoswebdesigns.com/blog/homepage-design-best-practices-2026/)).

**Fix:** keep a compact "Get a quote" pill in the mobile header
(`inline-flex`, `min-h-11`), and repeat it in the hero at 390px. One primary
action, same wording in nav and hero.

### 2. The hero doesn't answer "what do you sell, to whom, why you"

`src/components/Hero.tsx:41-70` — eyebrow (`Zeolf · Rwanda & East Africa`),
centred 80px headline (`Connecting Every Horizon.`), then a **21-word centred
paragraph** that lists six product categories. Hallmark's gate 58 flags both the
8-word h1 and the 21-word hero paragraph; gates 54/67 flag the eyebrow treatment.

**Why it matters:** 78% of top-quartile pages name a specific outcome in the
headline, only 22% of median pages do; generic stock photography in heroes
reduces conversion 6–14%; the 7-second test (what/who/next step) is failed by
86% of pages ([roast.page](https://roast.page/stats/hero-section-statistics)).
For manufacturers, the hero must state capability + proof + CTA
([Nopio](https://www.nopio.com/blog/b2b-website-design/)).

**Fix:** lead with the outcome and the proof, not the poetry:

> **Asphalt, kaolin and coal, specified to the tonne — from our Kigukiro plant.**
> 850 km laid · 470 mm pavement design · Marshall-tested for tropical heat · quoted in one working day.
> [Get a quote] [See the specs]

Keep the photograph, but as a *band* under a left-aligned statement rather than
the frame around it. Replace the interchange photo with the grader/plant imagery
already in `public/images` — the borrowed motorway is the single least credible
element on the page for a Rwandan buyer.

### 3. Two of six product cards look broken

`src/config/zeolfConfig.ts:232-243` and `:278` set `image: ""` for Coal Chemical
and Coal Fuel — a defensible choice (the comment explains it: nothing honest to
photograph yet). But `Products.tsx` renders the *badge* as a large grey centred
label in the empty frame, so the card reads as a failed image load and repeats
its own eyebrow verbatim ("Formulated · Made to Order" twice).

**Fix:** make the empty state deliberate — a spec-table panel, a material swatch
(coal/briquette texture), or a small "Photo pending — spec sheet available" tag.
Never print the badge string in the media slot.

### 4. Fonts: render-blocking third-party request, and the headline font most visitors never get

`index.html:86-92` loads Inter from Google Fonts with two preconnects; the CSS
asks for `"SF Pro Display", "Inter", …` first, and SF Pro only exists on Apple
devices. On Windows/Android the design silently becomes Inter; when
`fonts.googleapis.com` is slow or blocked, it becomes a system grotesque — which
is exactly what the audit screenshots show (the 80px headline is not the font the
design was drawn in).

**Why it matters:** self-hosting removes a DNS lookup + TLS handshake on a second
origin, is as fast or faster than the CDN in 2026 because caches are partitioned
per site, and avoids sending visitor IPs to Google (the 2022 Munich ruling found
hosted Google Fonts a GDPR violation) — see
[freesiteaudit](https://freesiteaudit.com/blog/self-hosting-fonts-vs-google-fonts-speed-and-privacy-tradeoffs)
and [sajjad.me](https://sajjad.me/blog/self-hosting-vs-google-fonts). Web-font
swaps are also a top-five CLS cause; `size-adjust` fallback overrides cut it.

**Fix:** ship two subset `.woff2` files (400/600) in `public/fonts`, `@font-face`
with `font-display: swap` + `size-adjust`/`ascent-override` on the fallback,
preload the display weight, delete both preconnects. Pick **one** family — either
commit to Inter everywhere or license a display face; the SF Pro → Inter →
system-sans cascade is three different designs.

### 5. 32 MB of unreferenced PNG masters are deployed

`public/images/src/*.png` — eight ~4 MB files (aggregates, grader, interchange…).
`grep -rn "images/src" src index.html scripts` returns nothing. `public/` is copied
into `dist/` verbatim, so the repo carries **43 MB of images** of which ~32 MB is
never requested.

**Fix:** move the masters to `design-src/` (outside `public/`) or delete them;
they are regenerated from the existing responsive set. This is the cheapest
deploy-size win on the board.

---

## P1 — quality and conversion, worth a sprint

### 6. 629 kB of JavaScript in one chunk, for four animation libraries

`npm run build` → `dist/assets/main-*.js` **629.57 kB / 209.27 kB gzip**, one chunk,
plus the 500 kB warning. `package.json` ships `gsap`, `@gsap/react`, `motion`,
`animejs` and `lenis`; all four are imported across `src/components`.

**Fix (Ponytail's ladder):** one library, then stop. `motion` already covers
scroll reveals and the text blur; keep `lenis` only if the smooth scroll survives
review (it is also the one thing that most annoys keyboard users). Delete the
other two, lazy-load `/products` via `React.lazy`, and re-measure. Target
<150 kB gzip for the landing route.

### 7. Standalone links are under the WCAG 2.2 minimum target

Audit found 19 interactive elements under 44px; the ones that matter are the
**desktop nav links at 15px tall** (`Navbar.tsx:58`) and the **footer/contact
links at 20px tall**. WCAG 2.2 AA **2.5.8 Target Size (Minimum)** requires 24×24
CSS px; the inline-in-a-sentence exception does *not* cover a nav bar or a stacked
footer list, and spacing only rescues them if the 24px circles don't intersect
([W3C](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html),
[practical guide](https://wcag22aa.org/new-criteria/target-size/)).

**Fix:** `min-h-6` (24px) on nav and footer links as a floor, `min-h-11` (44px) on
the primary CTA and mobile menu button. Padding only counts if the anchor itself
grows — put it on the `<a>`, not the `<li>`.

### 8. The cross-section diagram (Diagram Design skill)

It is the strongest idea on the page, and the render has three concrete faults:

1. **The "Subgrade" label is clipped** by the "FINISHED LEVEL · 0 MM" rule at the
   bottom of the plate — the layer's own name is cut in half.
2. **Labels sit inside the bands they name**, so "Wearing Surface" is dark-on-dark
   and unreadable at that size; Diagram Design's rule is labels *outside* the
   figure with leader lines, and ≥3:1 against what is actually behind them.
3. **Three numbering systems** compete: `01–05` in the plate, `01` again on the
   "Polymer-modified asphalt concrete" card, `01–05` again in the list. Plus the
   summary line "470 mm bound layers · 20-year pavement design" appears both
   top-right and bottom-left.

**Fix:** one numbering, labels outside, leader lines, and honour the "drawn to
scale" promise (50 mm vs 200 mm currently reads as ~1:2.6, not 1:4). Drop the
duplicate summary. If the plate survives, give the wrapper the layer list as its
text alternative instead of relying on the adjacent cards.

### 9. The copy promises "every specification published" and then truncates

`Products.tsx` clamps summaries with `…` ("supplied to a specification agreed with
the buyer bef…", "sampled before…"), under an H2 that says *"Six lines, every
specification published."* That contradiction is the kind of detail a technical
buyer notices.

**Fix:** either show the full sentence (they are 20–30 words, not paragraphs) or
add a "Specs" disclosure that expands in place instead of routing away.

### 10. Four links per card, all to the same place

Each product card has: image/top-right arrow, title, "View specs ↗", plus "Order
bulk" — the first three land on the same anchor. And the arrow-only affordance is
inconsistent (icon link top-right, text link bottom-left).

**Fix:** one whole-card link + one distinct secondary action ("Order bulk" →
quote form prefilled with the product). Everything else is a tap target competing
with the CTA.

### 11. Type system: 16 sizes, 13px body, per-element tracking

`uniqueFontSizes` came back as `[9, 10.5, 11, 12, 13, 14, 15, 16, 17, 19, 21, 26,
28, 40, 52, 80]`. Nine pixels is unreadable; 13px body is below comfortable
minimums on a phone in daylight; every one of those sizes carries its own
`tracking-[-0.374px]`-style override copied from Apple's spec.

**Fix:** an 8-step scale (12/14/16/20/24/32/48/80), body at 16px mobile / 17px
desktop, and tracking defined once per step, not per component.

### 12. 236 hardcoded hex literals bypass the token layer

The `@theme` block in `src/index.css:3-60` defines semantic colours, yet
components contain **236** `#rrggbb` literals — 71× `#1d1d1f`, 45× `#707070`,
24× `#0066cc`, 19× `#0071e3` (two blues for the same role), 15× `#ffffff`.
Hallmark gate 48 raised all 216 class-level occurrences.

**Fix:** replace literals with `text-ink`, `text-slate`, `bg-accent` etc.; collapse
`apple-blue`/`pricing-blue`/`zeolf-blue` into one accent + one hover. Then a
rebrand is a 10-line diff instead of a 236-site search.

### 13. Eyebrows everywhere, plus five adjacent duplicate strings

Hallmark gates 54/67: five `eyebrow + h2` pairs (`THE RANGE`, `WHERE IT GOES`,
`WHERE IT HAS BEEN USED`…), 18 uppercase labels at 11–13px with 0.14em tracking.
The text audit also found **five adjacent duplicate strings**: "Browse the range"
×2 (hero callout has two links with the same label), "Formulated · Made to Order",
"Graded by Proximate Analysis", "Price a supply", "Request a Quote".

**Fix:** keep eyebrows where they do real work (one per section at most), delete
the duplicate CTA labels, and give the two hero callout links different jobs
("See the specs" / "Get a quote").

---

## P2 — polish and hygiene

14. **Pure white + glass + hover-zoom.** sloplint: `#ffffff` base (gates 7a/7b),
    `backdrop-blur-sm over bg-black/40` (gate 29), `hover:scale-[1.02]` on photos
    (gate 11). Tint the paper (`#fbfbfd` is already in the system — use it), drop
    the hover scale, keep the blur for the one drawer scrim.
15. **Progressive enhancement.** Gate 62: `.cta-roll__ghost` is `opacity: 0` at
    rest and depends on a script to appear. If the bundle fails, a CTA label is
    invisible. Render the resting state visible and animate *from* it.
16. **Lazy first images on three sections** (gate 28a, `Divisions.tsx:67`,
    `Products.tsx:158`, `Projects.tsx:239`, `ProductsPage.tsx:279`). Fine for
    below-fold sections; on `/products` the first card image is plausibly the LCP
    element — make that one `eager` + `fetchpriority="high"`.
17. **Hero image is over budget.** 265 kB WebP, `sizes="100vw"` capped at 1400w,
    yet rendered at 1526 px on a wide display (upscaled). Cap the container at
    1400 px, add a 1920w variant or an AVIF, and aim ≤200 kB.
18. **Dashes and fragments.** Four em-dashes in body copy; Hallmark gate 19 wants
    commas/colons/parentheses. Humanizer would also flag the fragment stacks
    ("Formulated · Made to Order", "Graded by Proximate Analysis") as a tic.
19. **Token noise.** Six radii (4/10/20/28/32/36), two font families plus legacy
    aliases, `--color-canvas` == `--color-gallery-white` == `#fff`. /taste would
    read this as a system with no decisions: pick 3 radii, 1 surface scale.
20. **Anchor offset.** `ANCHOR_OFFSET = 64` in `useSmoothScroll.ts` against a 48px
    header — verify `#anatomy` / `#products` land with breathing room on mobile
    where the header is 48px too.

## What already passes (don't "fix" these)

- **Reduced motion** is genuinely handled: `useSmoothScroll`, `Hero`, `Products`,
  `Projects`, `RoadAnatomy` all bail on `prefers-reduced-motion`. The audit's
  reduced-motion pass found only ordinary 200 ms colour transitions left.
- **The h1 is accessible**: a `sr-only` copy carries the text, the animated words
  are `aria-hidden`. My first automated pass reported a duplicate headline — that
  was the harness, not the page.
- **Caption contrast passes**: measured from rendered pixels at 18:1 for the
  project-card captions (needs 4.5:1 at 13px). The gradient scrim is doing its job.
- **The cross-section toggle** has real `tablist`/`tab`/`aria-selected` semantics.
- **No stock-photo sins in the product grid**: five of six cards use real
  material photography, and the sixth documents why it doesn't.

## Patch plan

| # | Change | Impact | Effort |
|---|---|---|---|
| 5 | Move `public/images/src` out of the deploy | deploy −32 MB | 5 min |
| 1 | Mobile header CTA + hero CTA | conversion (P0) | 30 min |
| 4 | Self-host 2 Inter weights, drop preconnects | LCP, CLS, privacy | 1 h |
| 3 | Deliberate empty-product panel | looks unbroken | 45 min |
| 7 | 24px floor on nav/footer links | WCAG 2.2 AA | 20 min |
| 2 | Rewrite hero: outcome + proof + 2 CTAs | conversion (P0) | half a day |
| 8 | Diagram: labels out, one numbering, real scale | credibility | half a day |
| 6 | Drop 2 animation libs, code-split `/products` | −100 kB gzip est. | half a day |
| 11–12 | 8-step type scale, tokens over literals | maintainability | 1–2 days |
| 9–10, 13–20 | copy, card affordances, polish | craft | ongoing |

## Sources

- WCAG 2.2 SC 2.5.8 Target Size (Minimum) — [W3C Understanding](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [wcag22aa.org](https://wcag22aa.org/new-criteria/target-size/)
- Core Web Vitals thresholds (LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1 at p75) — [web.dev](https://web.dev/articles/defining-core-web-vitals-thresholds), [Evaluat 2026](https://www.evaluat.com/blog/what-are-core-web-vitals)
- Above-the-fold conversion data (mobile CTA 59%, stock heroes −6–14%, sticky CTA +9–15%) — [roast.page hero statistics 2026](https://roast.page/stats/hero-section-statistics), [Mantas, Above the Fold 2026](https://mantasauk.com/articles/above-the-fold-real-estate-2026/)
- Manufacturing/B2B hero & RFQ requirements — [Nopio](https://www.nopio.com/blog/b2b-website-design/), [LOW/CODE](https://www.lowcode.agency/blog/b2b-website-homepage-best-practices-that-convert)
- Self-hosting fonts, CLS and the 2022 Munich GDPR ruling — [freesiteaudit](https://freesiteaudit.com/blog/self-hosting-fonts-vs-google-fonts-speed-and-privacy-tradeoffs), [sajjad.me](https://sajjad.me/blog/self-hosting-vs-google-fonts), [OTTopSEO font loading](https://www.overthetopseo.com/font-loading-seo-cls-web-fonts/)
- Skill rules applied: `.claude/skills/hallmark` (gates, sloplint), `.claude/skills/impeccable` (type/spacing slop detector), `.claude/skills/diagram-design` (label and contrast rules), `.claude/skills/humanizer` (copy tics), `.claude/skills/ponytail` (YAGNI ladder).

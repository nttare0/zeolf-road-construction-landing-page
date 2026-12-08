# Zeolf — findings from a real browser

Run against `localhost:4173` (production build of `74d1b43`), headless Chromium
at 1440×900, 390×844 and 768×844. Screenshots in `/tmp/shots/`, axe-core 4 with
`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `best-practice`.

---

> **Status — shipped in `227f01e`.** Items 1, 2, 3, 7, 8 and 10 are fixed, plus
> the project progress rail (same dead control as the arrows). axe-core now
> returns **0 violations**, down from 53.
>
> Fixed along the way and not in the original list: the secondary blue labels
> sat at 4.31:1 on the grey sections and moved to `#0066cc`; the navbar logo's
> `aria-label` disagreed with its visible wordmark.
>
> **Item 5 also shipped, in `a815f1b`.** Responsive WebP variants plus per-slot
> `sizes`. Image transfer for a full scroll dropped from 1848K to 734K at
> 1440 @1x, and from 1884K to 1054K at 1440 @2x. The hero was additionally
> being *upscaled* at the widest breakpoint — it drew 1526px from a 1400px file.
>
> **Item 4 also shipped, in `791d86d`.** The stat row moved above the
> photograph rather than the photograph shrinking. Trimming the band and
> spacing alone recovered 158px of the 238px needed and still landed at 946px
> against a 900px viewport; data ends at 590px now and is fully visible at 800
> and 900 tall.
>
> Promoted to **zeolf-road.vercel.app** the same day, fast-forwarding `main`
> from `daf8b78`. That project had not received the count-up either — it was
> still serving `97c6d0c`.
>
> **Deliberately left alone:** item 6 (four animation libraries). It is
> engineering tidiness, not an improvement anyone feels.

---

## First, a correction

The last review was written from source alone. Now that the page actually runs,
**two of its claims were wrong:**

- *"Reduced motion removes animation instead of reducing it."* False in outcome.
  Under `prefers-reduced-motion: reduce` every reveal heading ends at
  `opacity: 1, transform: none`, CSS transitions drop to `0.01ms`, and the
  counters still land on `850 / 99.4 / 24/7`. Nothing is hidden or broken. The
  media query simply never registers the tween. That is a legitimate way to
  honour the preference — not a defect. **Withdrawn.**
- *"`background-size` transition repaints every frame."* True in mechanism,
  wrong in weight. It lives on `.link-draw` — a 1px underline on nav and footer
  links, hover-only. The repaint is a few hundred pixels on a pointer device.
  **Downgraded to cosmetic.**

And one thing I thought I saw in a screenshot that measurement disproved: the
navbar logo looked clipped. Its `getBBox()` bottoms out at y=80 inside an
82-unit viewBox. It was my crop, not the art. **Not a bug.**

The verdict below replaces the old one.

---

## The finding that matters

**The motion is fine. The page is not accessible and ships 1.8 MB of images.**

Every one of the seven animation findings from the source review was, at real
size, either already correct or too small to see. Meanwhile axe returns **53
serious colour-contrast failures**, the page has **no `<h1>`**, and the carousel
arrows have **never done anything on desktop**. Priorities were inverted.

---

## Ranked changes

### 1. Small grey text fails contrast — 53 nodes, serious
`#86868b` on white measures **3.51:1**. AA needs 4.5:1 below 18px. It is used
for: the hero eyebrow (11px), stat units and labels (12–16px), every product
SKU line (11px), project meta labels, and the footer.

**Evidence:** `Hero.tsx:60`, `Hero.tsx:130`, `Hero.tsx:133`, and 49 more;
axe `color-contrast`.
**Change:** `#86868b` → `#6e6e73` for text under 18px. That value is already in
the palette (it is the Anatomy inactive colour) and measures ~4.6:1.
**Impact:** the single largest accessibility gain available. Zero visual
disruption — the greys are one step apart and both are secondary text.
**Improves the site?** **Yes.** This is the one to do first.

### 2. There is no `<h1>` anywhere on the page
The hero headline is `<p class="display-tight">` inside `BlurText`
(`BlurText.tsx:414` renders a `<p>`). `document.querySelectorAll('h1').length`
returns **0**; axe fires `page-has-heading-one`.

**Evidence:** `Hero.tsx:64`, axe `page-has-heading-one`.
**Change:** let `BlurText` take an `as` prop and render the hero one as `h1`.
Styling is already on the class string, so nothing moves.
**Impact:** the page's primary keyword content currently sits in a paragraph.
Screen-reader users get no document landmark; search engines get no title.
**Improves the site?** **Yes.** Small change, outsized structural effect.

### 3. The Projects carousel is a dead control on desktop
There are **3 projects** and the card is sized `(100vw - 3rem - 2.5rem)/3`, so
all three fit. Measured: `scrollWidth − clientWidth = 0`. Therefore
`step()` scrolls nothing, the counter is pinned at `01/03`, and neither arrow
ever becomes disabled — they look live, do nothing, and never say so.

**Evidence:** `Projects.tsx:104–110` (scrollBy), `Projects.tsx:92` (counter),
measured `scrollable: 0`, `counter: "01/03"` before and after clicking Next.
**Change:** render the arrows and counter only when the track actually
overflows. On desktop, three cards is the whole collection — present it as such.
**Impact:** removes a control that lies. Costs nothing to keep the mobile
snap-scroll, where it is genuinely useful.
**Improves the site?** **Yes.** This is the clearest interaction defect on the page.

### 4. The hero stats — including the new counters — are below the fold
At 1440×900 the hero section is **1178px tall**. The image runs 614→1010 and the
stats begin at **1058**. The count-up we just shipped is never visible on load;
you see it only after scrolling past the photograph.

**Evidence:** section geometry dump; `imgTop 614`, `imgBottom 1010`,
`dlTop 1058`, viewport 900.
**Change:** design decision, not a patch. Either cap the hero image height so
the stat row clears 900px, or accept that the numbers are a second-beat reward
for scrolling. **Do not** move the stats above the CTAs — that would put
inventory ahead of the claim, which is against the hero rule.
**Impact:** moderate. The counters work correctly; they are just not on screen
at the moment of first impression.
**Improves the site?** **Yes, but it is a composition change** — needs your call,
not mine, given the standing rule about not touching the hero layout.

### 5. 1.8 MB of images, no responsive variants anywhere
12 images, zero `srcset`. The hero LCP image is
`interchange-aerial.jpg` at **1400×875 / 250 KB** with `fetchpriority="high"` —
good — but a 390px phone downloads all 1400px. Worst offender is
`bitumen-drums.jpg` at **368 KB**.

**Evidence:** `totalImgs 12`, `allSrcset 0`; per-file sizes measured.
**Change:** emit `srcset` at 640/1024/1400 and serve WebP/AVIF. Also:
`hero-aerial.jpg` (136 KB) is referenced nowhere — delete it.
**Impact:** roughly 60% off the image payload on mobile; direct LCP gain.
**Improves the site?** **Yes.** Highest performance return of anything here.

### 6. Four animation libraries ship 206 KB gzip
`gsap` + `animejs` + `motion` + `lenis`, plus `@gsap/react`. Duties: reveals and
hero parallax (gsap), BlurText and CountUp (motion), product filter (animejs),
smooth scroll (lenis). Total JS is **619 KB raw / 206 KB gzip**.

**Evidence:** `package.json`; `dist/assets/index-*.js`.
**Change:** the honest consolidation is animejs → gsap (one filter tween) and
motion → gsap for the counter. That is a refactor with real regression risk on
behaviour you have approved.
**Impact:** could remove ~40–60 KB gzip. Real, but it is engineering tidiness,
not a felt improvement — no user perceives the byte count after the first load.
**Improves the site?** **Marginally.** Worth doing eventually, not now.

### 7. Nav links are 15px tall — below the 24px target minimum
Primary nav anchors measure **97×15**. Fine with a mouse, cramped on a phone.

**Evidence:** measured `{w: 97, h: 15}`; also axe `label-content-name-mismatch`
on the logo link (`aria-label="Zeolf home"` vs visible `ZEOF`).
**Change:** vertical padding on nav anchors; align the logo label.
**Impact:** small, real, touch-only.
**Improves the site?** **Yes**, modestly.

### 8. Two systems still animate `.project-card` — confirmed, self-inflicted
`Projects.tsx:25` registers `.project-card` through `useScrollReveal`
(`fromTo` at `top 94%`), while `:48` and `:63` run their own `fromTo` on the same
selector at `top 85%`. Both write `opacity` and `y`. The second one starts later
and re-asserts `opacity: 0` while the first is in flight.

**Evidence:** same file, lines 25 and 48/63; both selectors literal.
**Change:** delete line 25.
**Impact:** low and hard to catch by eye — the offsets are 22px vs 28px, so the
worst case is a sub-frame nudge. It is a correctness fix, not a visible one.
**Improves the site?** **Yes, slightly** — removes a latent flicker rather than a
current one. Cheapest good hygiene on this list.

### 9. Count-up at 1.8s is slow for a number being read
**Evidence:** `Hero.tsx:125`.
**Change:** `duration` 1.8 → 1.2 with `expo`.
**Impact:** marginal now that I know the counters sit below the fold — you
arrive at them already settled. If item 4 is fixed, this becomes visible and
worth doing.
**Improves the site?** **Only in combination with item 4.**

### 10. The nav underline repaints instead of compositing
`.link-draw` transitions `background-size` (`index.css:97`) on hover.
**Change:** transform a pseudo-element's `scaleX` instead.
**Impact:** negligible — 1px, hover-only, pointer devices only.
**Improves the site?** **No, not perceptibly.** Listed for completeness; skip it.

---

## What is genuinely good

Worth saying, because most of this list is unflattering:

- **Contrast is the only visual a11y failure.** All 12 images have alt text.
  Every control is a real `<button>`/`<a>`, no div-buttons. Focus states exist.
- **Reduced-motion is handled correctly** (see the correction above). So is the
  below-1024px path — no pinning, native snap scroll, everything reachable.
- **The scroll reveals fire properly.** Every heading goes 0 → 1 on entry and
  stays. The one-shot approach is right: nothing re-animates on scroll-back.
- **The design itself is strong.** Type scale, the Anatomy core-sample, the
  image choice, the spacing rhythm — it reads like a real contractor, not a
  template. Section scores from the earlier pass (8 / 8 / 7.5 / 8.5 / 7.5 / 7.5)
  hold up on screen.
- **No layout shift, no scroll jank, no console errors** in Chromium.

---

## If you only do three things

1. **`#86868b` → `#6e6e73`** — one token, 53 violations gone.
2. **Make the hero headline an `h1`** — one prop, restores document structure.
3. **Hide the carousel arrows when nothing overflows** — one condition, kills the
   only interaction on the page that does nothing.

Then item 4 (hero fold) as a design conversation, and item 5 (image srcset) as
the performance pass.

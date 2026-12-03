import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { productCategories, products, type Product, type ProductCategory } from "../config/zeolfConfig";
import { useScrollReveal } from "../hooks/useScrollReveal";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";
import { responsiveSrc, responsiveSrcSet } from "../lib/images";
import { asset } from "../lib/base";
import { applyHead } from "../lib/head";
import {
  ORIGIN,
  FAQ,
  canonical,
  pageSeo,
  productSchema,
  webPageSchema,
  faqSchema,
  breadcrumbSchema,
} from "../lib/schema";
import SiteFooter from "../components/SiteFooter";
import PageNav from "../components/PageNav";

/**
 * /products — the catalogue, in full.
 *
 * The homepage section is a teaser. This page is where someone buying goes, so
 * it is built like a trade catalogue rather than a marketing page: the index is
 * always reachable, every spec is open, and each row says in plain words what
 * the material is and what it is used for before it gives a single number.
 *
 * The design decision worth naming is that the photograph is a *panel* on the
 * desktop layout, not a strip. A long vertical image column beside the spec
 * table gives the row a spine and lets one photograph carry the whole product,
 * where the old 300px-wide band made every product look like a thumbnail of the
 * same shape. On a phone it goes back to a wide crop at the top, because a
 * tall panel above the fold would push the specs off the screen.
 *
 * Deliberately no router: one bundle, one HTML shell, pathname decides the page,
 * and the rewrite in vercel.json returns this document for /products.
 */

const REVEAL = [
  { selector: "[data-products-page] .reveal-heading", y: 18 },
  { selector: "[data-products-page] .catalogue-card", y: 24, stagger: 0.05, maxStagger: 0.2 },
];

export default function ProductsPage({ onQuote }: { onQuote: () => void }) {
  /**
   * A division card on the homepage links here as
   * `/products?category=Asphalt#catalogue`. The filter is
   * applied on first render, so the reader lands with the right shelf already
   * open rather than on "All Products" wondering which of six lines was meant.
   *
   * The query is dropped again as soon as it has been read (replaceState, not
   * pushState): the URL a customer copies should be the clean page, and a
   * filter the reader then changes by hand must not leave a stale parameter
   * claiming a different view.
   */
  const [category, setCategory] = useState<ProductCategory>(() => {
    if (typeof window === "undefined") return "All Products";
    const wanted = new URLSearchParams(window.location.search).get("category");
    if (!wanted) return "All Products";
    return productCategories.find((c) => c === wanted) ?? "All Products";
  });

  /**
   * A line the index can point at but the open filter has hidden. Clicking it
   * has to reopen the whole range first, and the scroll can only happen after
   * that render — so the target is parked here and an effect moves to it once
   * the card exists, instead of guessing at a frame count.
   */
  const [pendingJump, setPendingJump] = useState<string | null>(null);

  useEffect(() => {
    if (!pendingJump) return;
    const card = document.getElementById(pendingJump);
    if (!card) return;
    card.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    setPendingJump(null);
  }, [pendingJump, category]);

  useEffect(() => {
    if (!window.location.search) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("category");
    window.history.replaceState(null, "", url.pathname + (url.hash || ""));
  }, []);

  useScrollReveal(REVEAL, category);

  // Title, canonical, social card and structured data for this page. The shell
  // in index.html carries the homepage's; this replaces them on mount.
  useEffect(() => {
    const page = pageSeo("/products");
    applyHead({
      title: page?.title ?? document.title,
      description: page?.description ?? "",
      canonical: canonical("/products"),
      image: `${ORIGIN}/images/coal-chemical.webp`,
      jsonLd: [
        webPageSchema("/products"),
        breadcrumbSchema("/products", "Products"),
        faqSchema(),
        ...products.map((p) => productSchema(p.id)),
      ],
    });
  }, []);

  const shown = useMemo(
    () => (category === "All Products" ? products : products.filter((p) => p.category === category)),
    [category],
  );
  const groups: ProductCategory[] = category === "All Products" ? productCategories.slice(1) : [category];

  return (
    <div data-products-page className="min-h-screen bg-[#ffffff] text-[#1d1d1f]">
      <a
        href="#catalogue"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-14 focus:z-[60] focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-full focus:bg-[#0071e3] focus:px-5 focus:text-sm focus:text-white"
      >
        Skip to the catalogue
      </a>
      {/* The site's own header: the four links the homepage carries, this page
          marked as current, the quote action, and a labelled way back. */}
      <PageNav onQuote={onQuote} activePage="products" />

      <main>
        <Hero />

        {/*
          Desktop: index on the left, catalogue on the right. The index is the
          one thing a six-product catalogue benefits from most — it says where
          you are in the range and how much is left — and it stays in view while
          the specs scroll past it. On a phone it becomes a horizontal strip of
          chips above the list, which is the same information in one row.
        */}
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="lg:grid lg:grid-cols-[minmax(0,220px)_minmax(0,1fr)] lg:gap-12">
            {/* pt-10 mirrors the filter bar's lg:pt-10, so "In this range"
                sits on the same line as the first chip instead of 40px above it. */}
            <aside className="hidden pt-10 lg:block">
              <div className="sticky top-24 pb-10">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#707070]">In this range</p>
                <nav aria-label="Products on this page" className="mt-4 flex flex-col gap-1">
                  {products.map((p) => (
                    <a
                      key={p.id}
                      href={`#${p.id}`}
                      onClick={(event) => {
                        if (category === "All Products" || p.category === category) return;
                        // The line is not on screen, so the anchor has nothing to
                        // jump to. Open the whole range, then scroll to the card
                        // that just mounted; leaving the filter alone would land
                        // the reader at the top of the page with the URL changed.
                        event.preventDefault();
                        setCategory("All Products");
                        setPendingJump(p.id);
                      }}
                      /* The index is the map of the whole range, so it keeps
                         every line in view when a shelf is open — but the four
                         that are not on screen step back. */
                      className={`group flex min-h-[44px] items-start justify-between gap-3 rounded-lg py-3 text-[13px] leading-snug transition-colors hover:text-[#0066cc] ${
                        category === "All Products" || p.category === category
                          ? "text-[#1d1d1f]/75"
                          : /* #6e6e73, not ink/35: 35% ink on white is 2.17:1 —
                               a link the filter has pushed out of view was
                               rendered as text nobody could read. Still steps
                               back from the open shelf, at 5.07:1. */
                            "text-[#6e6e73]"
                      }`}
                    >
                      <span>{p.name}</span>
                      <ArrowUpRight
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8e8e93] transition-colors group-hover:text-[#0066cc]"
                        aria-hidden="true"
                      />
                    </a>
                  ))}
                </nav>
                <div className="mt-8 border-t border-black/8 pt-6">
                  <p className="text-[12px] leading-relaxed text-[#707070]">
                    Each line in plain words first: what it is, what it is used for, then every published figure.
                  </p>
                  <button
                    type="button"
                    onClick={onQuote}
                    className="btn-press mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-[13px] font-medium text-[#0066cc] hover:text-[#0071e3]"
                  >
                    Ask for pricing
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </aside>

            <div>
              <FilterBar category={category} setCategory={setCategory} count={shown.length} />

              <div id="catalogue" className="scroll-mt-24 pb-14 pt-8">
                {groups.map((group) => {
                  const rows = shown.filter((p) => p.category === group);
                  if (!rows.length) return null;
                  return (
                    <section key={group} className="mb-14 last:mb-0" aria-labelledby={`group-${slug(group)}`}>
                      <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-black/8 pb-3">
                        <h2
                          id={`group-${slug(group)}`}
                          className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#1d1d1f]"
                        >
                          {group}
                        </h2>
                        <span className="tnum shrink-0 text-[12px] text-[#707070]">
                          {rows.length} {rows.length === 1 ? "product" : "products"}
                        </span>
                      </div>
                      <div className="flex flex-col gap-6">
                        {rows.map((product) => (
                          <CatalogueCard key={product.id} product={product} onQuote={onQuote} />
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <Questions />
      <ClosingCta onQuote={onQuote} />
      </main>

      <SiteFooter />
    </div>
  );
}

/** Category chips, with the count of what is currently shown. */
function FilterBar({
  category,
  setCategory,
  count,
}: {
  category: ProductCategory;
  setCategory: (c: ProductCategory) => void;
  count: number;
}) {
  return (
    <div className="sticky top-12 z-30 -mx-4 border-b border-black/8 bg-[#ffffff]/90 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0 lg:py-0 lg:pt-10 lg:backdrop-blur-none">
      {/* The last chip is cut off on a narrow phone, which used to read as a
          layout bug rather than a scrollable row. The gradient is the cue. */}
      <div className="relative">
      <div className="flex items-center gap-2 overflow-x-auto pb-0.5 pr-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {productCategories.map((c) => {
          const active = c === category;
          return (
            <button
              key={c}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(c)}
              className={`inline-flex min-h-[44px] shrink-0 items-center rounded-full px-3.5 text-[13px] font-medium transition-colors ${
                active
                  ? "bg-[#1d1d1f] text-white"
                  : "text-[#6e6e73] hover:bg-[#f5f5f7] hover:text-[#1d1d1f]"
              }`}
            >
              {c}
            </button>
          );
        })}
        <span className="tnum ml-auto hidden shrink-0 pl-2 text-[12px] text-[#707070] sm:block" aria-live="polite">
          {count} shown
        </span>
      </div>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white to-transparent lg:hidden"
      />
      </div>
    </div>
  );
}

/**
 * The left panel of a catalogue row — the thing that gives the range a spine.
 *
 * A photograph where the line has one; where it does not, the product's own
 * grade marks set in the page's type, never a stand-in photograph. The panel
 * stays the surface grey all the way down to the card's edge, so on a card
 * whose text runs longer than a 4:5 frame the photograph sits in a mat rather
 * than over a white hole. On a phone it is the wide crop at the top: a tall
 * panel above the fold would push the specification off the screen.
 */
function Panel({ product }: { product: Product }) {
  return (
    <div
      className={`flex flex-col bg-[#f5f5f7] ${
        // A photograph needs the wide crop on a phone; a panel that carries
        // only a label does not need 244px of empty grey above the title.
        product.image ? "max-md:aspect-[16/10]" : "max-md:h-28"
      } ${
        // A full-bleed column, not a mat. Pinned to the top, a 4:5 photograph
        // left ~240px of bare grey under it on a card with a long spec table;
        // centred, the same grey moved to the top and sat beside the first line
        // of the text column. Either way the panel read as unfinished. The
        // photograph now fills the column and is cropped to it, which is what
        // the panel was for.
        product.image ? "md:justify-start" : ""
      }`}
    >
      {product.image ? (
        <img
          src={responsiveSrc(product.image)}
          srcSet={responsiveSrcSet(product.image)}
          sizes="(min-width: 1280px) 332px, (min-width: 768px) 288px, 100vw"
          alt={product.imageAlt}
          className="h-full w-full object-cover object-center transition-transform duration-[600ms] ease-[var(--ease-out)] group-hover:scale-[1.02] max-md:aspect-[16/10] md:aspect-auto md:h-full md:min-h-[320px]"
          loading="lazy"
        />
      ) : (
        <div className="grid flex-1 place-items-center px-8 py-12">
          <span
            aria-hidden="true"
            className="select-none text-center text-[12px] font-medium uppercase leading-[1.9] tracking-[0.14em] text-[#6e6e73]"
          >
            {product.badge}
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * One product.
 *
 * Reading order is the order a buyer asks the questions in: what is it, what
 * would I use it for, then the numbers. The card is a picture and a plain
 * sentence or two; the specification sits under a thin rule, one column, so a
 * value can be read without being broken across three lines.
 *
 * Three of the six lines have no photograph, and a stock picture of another
 * company's stock would be a lie told in the most convincing format available.
 * Those lines used to drop the picture column and run full width, which made
 * them read as a different class of thing from the four beside them in the
 * range. Every row now keeps the same left panel: a photograph where there is
 * one, the product's own grade marks set in the page's type where there is not.
 *
 * The panel is a full-height mat in the surface grey rather than a frame around
 * the picture. Cards whose text runs longer than a 4:5 photograph used to show
 * a white hole under the image — the panel now carries the grey down to the
 * card's own edge, so a short card and a long one look like the same object.
 */
function CatalogueCard({ product, onQuote }: { product: Product; onQuote: () => void }) {
  return (
    <article
      id={product.id}
      className="catalogue-card group scroll-mt-24 overflow-hidden rounded-[24px] border border-black/8 bg-[#ffffff] transition-colors hover:border-black/15"
    >
      <div className="md:grid md:grid-cols-[minmax(0,288px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,332px)_minmax(0,1fr)]">
        <Panel product={product} />

        <div className="flex flex-col p-6 sm:p-8">
          {/* The grade marks live in the panel when there is no photograph, and
              here when there is. Never both: the two lines without a picture
              used to print the same label twice on one row. */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {product.image ? (
              <span className="tnum text-[11px] font-medium uppercase tracking-[0.1em] text-[#0066cc]">
                {product.badge}
              </span>
            ) : null}
            <span className="text-[12px] text-[#707070]">{product.category}</span>
          </div>

          <h3 className="display-tight-sm mt-2.5 text-[22px] font-semibold leading-snug text-[#1d1d1f] sm:text-[25px]">
            {product.name}
          </h3>
          {/* The card opens with the two questions a buyer actually arrives
              with — what is this, and what would I use it for — in plain
              words. Delivery terms and sold-by units used to sit at the foot of
              the card; they answered a question no one had asked yet, and they
              are gone. */}
          <dl className="mt-4 space-y-3.5">
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#707070]">What it is</dt>
              <dd className="mt-1 max-w-[62ch] text-[15px] leading-[1.6] text-[#1d1d1f]">{product.whatItIs}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#707070]">Where it's used</dt>
              <dd className="mt-1 max-w-[62ch] text-[15px] leading-[1.6] text-[#1d1d1f]">{product.usedFor}</dd>
            </div>
          </dl>

          {/* The numbers are still here, one step quieter than the sentence
              above them: whoever needs ⁄ 12 kN at 60 °C will scroll for it,
              and nobody else has to read it. */}
          <p className="mt-6 border-t border-black/8 pt-4 text-[11px] font-medium uppercase tracking-[0.1em] text-[#707070]">
            Specifications
          </p>
          {product.specSource ? (
            /* #6e6e73, not #86868b: the lighter grey is 3.6:1 on white and this
               is body text, not a label. The note carries the honesty claim for
               every row below it, so it has to be readable. */
            <p className="mt-2 text-[12px] leading-relaxed text-[#6e6e73]">{product.specSource}</p>
          ) : null}
          <dl className={`${product.specSource ? "mt-3" : "mt-4"} border-t border-black/8`}>
            {product.specs.map((spec) => (
              <div
                key={spec.label}
                className="flex flex-col gap-0.5 border-b border-black/[0.06] py-2.5 last:border-b-0 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-4 sm:gap-y-0"
              >
                {/* One column, not two. Split in half, a value like "Reactive
                    sodium silicate + emulsified polymer" wrapped to five lines
                    beside an empty right margin; at full width it reads as one
                    line. The label gets a fixed measure so the values still
                    line up down the card. */}
                {/* On a phone the label goes above its value. Side by side
                    inside 358px, the fixed label column left "4.5–5.5% by mass"
                    wrapping to two lines under a label that did not. */}
                <dt className="text-[12px] leading-snug text-[#6e6e73] sm:w-[10.5rem] sm:shrink-0 sm:text-[13px]">
                  {spec.label}
                </dt>
                <dd className="tnum min-w-0 flex-1 text-[14px] font-medium leading-snug text-[#1d1d1f] sm:text-[13px]">
                  {holdUnits(spec.value)}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-black/8 pt-5">
            <button
              type="button"
              onClick={onQuote}
              className="btn-press inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#0071e3] px-5 text-[14px] font-medium text-white hover:bg-[#0077ed]"
            >
              Order in bulk
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            {/* Only for the line that is actually laid on a road. "See how it
                is laid" was on every card, so a waterproofing membrane or a drum of
                DIPA promised to show something that does not exist. */}
            {product.pavementLayer ? (
              <a
                href={`${asset("/")}#anatomy`}
                aria-label={`See how it is laid — ${product.name}`}
                className="quiet-step inline-flex min-h-11 items-center text-[13px] font-medium text-[#0066cc] hover:text-[#0071e3]"
              >
                See how it is laid
                <ArrowUpRight className="quiet-step__arrow ml-1 h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : (
              <a
                href={`${asset("/")}#divisions`}
                aria-label={`Where it is used — ${product.name}`}
                className="quiet-step inline-flex min-h-11 items-center text-[13px] font-medium text-[#0066cc] hover:text-[#0071e3]"
              >
                Where it is used
                <ArrowUpRight className="quiet-step__arrow ml-1 h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/**
 * The opening screen: what this page is, and the three facts a buyer checks
 * first.
 *
 * Redesigned from a headline, a paragraph and three numbers floating to the
 * right of it. The numbers were the page's evidence, set as an ornament; they
 * now sit in a strip across the full measure under a single hairline, label
 * above value, ruled between columns — the header of a data sheet, which is
 * what this page is. Nothing here counts the range by hand: the line count and
 * the spec-row count are read from the catalogue, so the figures cannot fall
 * behind the list they describe.
 */
function Hero() {
  const specRows = products.reduce((n, p) => n + p.specs.length, 0);
  const facts = [
    { label: "Product lines", value: String(products.length).padStart(2, "0") },
    { label: "Spec rows published", value: String(specRows) },
    { label: "Answer time", value: "1 day" },
  ];
  return (
    <section className="border-b border-black/8 px-4 pb-10 pt-12 sm:px-6 sm:pb-12 sm:pt-16">
      <div className="mx-auto max-w-6xl">
        <h1 className="display-tight reveal-heading max-w-[19ch] text-[40px] font-semibold leading-[1.02] tracking-[-0.03em] text-[#1d1d1f] sm:text-[58px]">
          Every material we sell, with the full specification.
        </h1>
        <p className="mt-5 max-w-[56ch] text-[16px] leading-[1.6] text-[#707070] sm:text-[18px]">
          What each line is and what it is used for, in plain words, with every published figure
          underneath. Priced on volume and distance from the Kigali plant.
        </p>
        <dl className="mt-10 grid grid-cols-3 border-t border-black/8 pt-5 sm:mt-12 sm:pt-6">
          {facts.map((fact, i) => (
            <div
              key={fact.label}
              className={`pr-2 sm:pr-6 ${i > 0 ? "border-l border-black/8 pl-4 sm:pl-6" : ""}`}
            >
              {/* A fixed label height on a phone: "Spec rows published" takes
                  two lines inside 110px, and without it the three values below
                  sit at three different heights. */}
              <dt className="min-h-[2.4em] text-[11px] uppercase leading-[1.35] tracking-[0.1em] text-[#707070] sm:min-h-0">
                {fact.label}
              </dt>
              <dd className="tnum display-tight mt-2 text-[30px] font-semibold leading-none text-[#1d1d1f] sm:text-[38px]">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

const NEXT_STEPS = [
  {
    step: "01",
    label: "Send the material and the site",
    detail: "The product, the tonnage or units, and where it is going.",
  },
  {
    step: "02",
    label: "Priced within a day",
    detail: "Estimating replies with tonnage, haulage and a rate, in writing.",
  },
  {
    step: "03",
    label: "On our trucks",
    detail: "Truck, tipper or flatbed, scheduled around your pour, your kiln or your shipment.",
  },
];

/**
 * The questions buyers actually ask before a quote, answered in the open.
 *
 * Visible on purpose: the FAQPage structured data asserts these answers are on
 * the page, and an answer that only exists in a script tag is not eligible for
 * a rich result. <details> means it works with no JavaScript at all.
 */
function Questions() {
  return (
    <section className="border-t border-black/8 px-4 py-16 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="display-tight-sm text-[24px] font-semibold leading-tight tracking-[-0.02em] text-[#1d1d1f] sm:text-[28px]">
            Before you ask
          </h2>
          <p className="mt-3 max-w-[34ch] text-[14px] leading-relaxed text-[#6e6e73]">
            The questions that reach estimating before an order does. Anything
            else, ask us directly.
          </p>
        </div>
        {/* A list, not a <dl>: a <dl> may only contain dt/dd pairs, and a
            <details> wrapping both is neither. That is a real axe failure, not
            a technicality — screen readers announce dl contents as pairs.
            The rules between rows are on the row, not the list, so the first
            question does not start under a stray line. */}
        <ul className="divide-y divide-black/8 border-t border-black/8">
          {FAQ.map((item) => (
            <li key={item.question}>
              <details className="group">
                <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 py-2 text-[16px] font-medium text-[#1d1d1f] marker:content-none [&::-webkit-details-marker]:hidden">
                  <h3 className="text-[16px] font-medium">{item.question}</h3>
                  <span
                    aria-hidden="true"
                    className="text-[#86868b] transition-transform duration-200 ease-[var(--ease-out)] group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="max-w-[68ch] pb-5 pr-8 pt-1 text-[15px] leading-relaxed text-[#6e6e73]">
                  {item.answer}
                </p>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ClosingCta({ onQuote }: { onQuote: () => void }) {
  // The catalogue ends on white and the site footer already closes on grey with
  // its own quote button. This block used to copy that footer treatment, which
  // stacked two grey slabs and two blue buttons a hundred pixels apart, and it
  // then repeated the "Order in bulk" pair that sits in the last card directly
  // above it. It now stays on the canvas, inside one hairline card, and answers
  // the only question left at the bottom of a spec sheet: what happens if I ask.
  return (
    <section className="px-4 pb-16 pt-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="rounded-[24px] border border-black/8 px-6 py-8 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#707070]">
                Still deciding
              </p>
              <h2 className="display-tight-sm mt-3 text-[24px] font-semibold tracking-[-0.02em] text-[#1d1d1f] sm:text-[30px]">
                Send us the material and the quantity.
              </h2>
              <p className="mt-2 max-w-[52ch] text-[15px] leading-relaxed text-[#707070]">
                Our estimating team prices the tonnage, hauls it to your site and answers within one
                working day.
              </p>
            </div>
            <button
              type="button"
              onClick={onQuote}
              className="btn-press inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-[#0071e3] px-6 text-[15px] font-medium text-white hover:bg-[#0077ed]"
            >
              Request a Quote
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <ol className="mt-8 grid gap-6 border-t border-black/8 pt-6 sm:grid-cols-3 sm:gap-8">
            {NEXT_STEPS.map((item) => (
              <li key={item.step} className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-3">
                <span className="tnum text-[11px] font-semibold tracking-[0.06em] text-[#707070]">
                  {item.step}
                </span>
                <div>
                  <p className="text-[14px] font-medium text-[#1d1d1f]">{item.label}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#707070]">{item.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/**
 * Keeps a number with its unit. "≥ 12 kN at 60 °C" was breaking into
 * "≥ 12 kN at 60" / "°C", and a specification that splits its own unit across
 * two lines is a specification you have to re-read. A non-breaking space after
 * each number fixes it without touching any value.
 */
const UNIT_TOKENS = /(\d)\s+(°C|kN|mm|%|L|ml|m²|m2|h|days?|tons?|units?|bags?|MPa|CBR)\b/g;
const holdUnits = (value: string) => value.replace(UNIT_TOKENS, "$1\u00a0$2");

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

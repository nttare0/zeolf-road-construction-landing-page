import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Scale, Truck } from "lucide-react";
import { productCategories, products, type Product, type ProductCategory } from "../config/zeolfConfig";
import { useScrollReveal } from "../hooks/useScrollReveal";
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
import { ZeolfLockup, ZeolfMarkOnly } from "../components/ZeolfLogo";
import SiteFooter from "../components/SiteFooter";

/**
 * /products — the catalogue, in full.
 *
 * The homepage section is a teaser. This page is where someone buying goes, so
 * it is built like a trade catalogue rather than a marketing page: the index is
 * always reachable, every spec is open, and each row states what it is sold by
 * and how it arrives.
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
      <header className="sticky top-0 z-40 border-b border-black/8 bg-[#ffffff]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-12 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a href={asset("/")} className="btn-press flex min-h-[44px] items-center text-[#1d1d1f]">
            <span className="sr-only">Zeolf home</span>
            <ZeolfLockup className="hidden h-[42px] w-auto sm:block" />
            <ZeolfMarkOnly className="h-7 w-auto sm:hidden" />
          </a>
          <div className="flex items-center gap-4">
            <a
              href={asset("/")}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-2 text-[13px] text-[#1d1d1f]/80 hover:text-[#1d1d1f]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Back to main site</span>
              <span className="sm:hidden">Main site</span>
            </a>
            <button
              type="button"
              onClick={onQuote}
              className="btn-press inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#0071e3] px-4 text-[13px] font-medium text-white hover:bg-[#0077ed]"
            >
              Request a Quote
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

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
            <aside className="hidden lg:block">
              <div className="sticky top-24 pb-10">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#707070]">In this range</p>
                <nav aria-label="Products on this page" className="mt-4 flex flex-col gap-1">
                  {products.map((p) => (
                    <a
                      key={p.id}
                      href={`#${p.id}`}
                      className="group flex min-h-[44px] items-start justify-between gap-3 rounded-lg py-3 text-[13px] leading-snug text-[#1d1d1f]/75 transition-colors hover:text-[#0066cc]"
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
                    Sold by tonnage, litre or unit. Priced on volume and distance from the Kigali plant.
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
                          className="text-[13px] font-medium uppercase tracking-[0.12em] text-[#707070]"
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

      <SiteFooter onQuote={onQuote} closing={false} />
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
              className={`inline-flex min-h-[44px] shrink-0 items-center rounded-full px-4 text-[13px] font-medium transition-colors ${
                active
                  ? "bg-[#1d1d1f] text-white"
                  : "bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e6e6e8]"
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
 * One product.
 *
 * Reading order is the order a buyer asks the questions in: what is it, what are
 * its numbers, what does it come in, how do I get it. The spec table is open,
 * two columns where there is room, and every row is label-left, value-right on a
 * shared baseline so the column can be scanned rather than read.
 */
function CatalogueCard({ product, onQuote }: { product: Product; onQuote: () => void }) {
  return (
    <article
      id={product.id}
      className="catalogue-card group scroll-mt-24 overflow-hidden rounded-[24px] border border-black/8 bg-[#ffffff] transition-colors hover:border-black/15"
    >
      <div className="md:grid md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f5f5f7] md:m-4 md:aspect-[3/4] md:w-[calc(100%-2rem)] md:self-start md:rounded-[20px] xl:aspect-[4/5]">
          {product.image ? (
            <img
              src={responsiveSrc(product.image)}
              srcSet={responsiveSrcSet(product.image)}
              sizes="(min-width: 1280px) 300px, (min-width: 768px) 260px, 100vw"
              alt={product.imageAlt}
              className="h-full w-full object-cover transition-transform duration-[600ms] ease-[var(--ease-out)] group-hover:scale-[1.03]"
              loading="lazy"
            />
          ) : (
            /* No photograph of this line exists, and a stock photograph of a
               different company's stock would be a lie told in the most
               convincing format available. The panel states the grade instead. */
            <p className="grid h-full place-items-center bg-[#e8e8ed] px-6 text-center text-[15px] font-medium leading-snug tracking-[0.02em] text-[#5c5c61]">
              {product.badge}
            </p>
          )}
        </div>

        <div className="flex flex-col p-6 sm:p-7">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="tnum text-[11px] font-medium uppercase tracking-[0.1em] text-[#0066cc]">
              {product.badge}
            </span>
            <span className="text-[12px] text-[#707070]">{product.category}</span>
          </div>

          <h3 className="display-tight-sm mt-2.5 text-[22px] font-semibold leading-snug text-[#1d1d1f] sm:text-[25px]">
            {product.name}
          </h3>
          <p className="mt-2.5 max-w-[60ch] text-[14px] leading-[1.6] text-[#707070]">{product.summary}</p>

          {/* Provenance sits above the table, outside it: a <p> is not allowed
              as a child of <dl>, and the note qualifies every row below it. */}
          {product.specSource ? (
            /* #6e6e73, not #86868b: the lighter grey is 3.6:1 on white and this
               is body text, not a label. The note carries the honesty claim for
               every row below it, so it has to be readable. */
            <p className="mt-5 text-[12px] leading-relaxed text-[#6e6e73]">{product.specSource}</p>
          ) : null}
          <dl className={`grid gap-x-8 border-t border-black/8 sm:grid-cols-2 ${product.specSource ? "mt-2" : "mt-6"}`}>
            {product.specs.map((spec) => (
              <div
                key={spec.label}
                className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-4 border-b border-black/8 py-2.5"
              >
                {/* "Mix grades" was breaking across two lines while "AC 14 / AC 20,
                    polymer-modified" broke at the slash. The label keeps one line
                    where it fits; the value is allowed to wrap but never to
                    hyphen-split a number. */}
                <dt className="shrink-0 whitespace-nowrap text-[13px] text-[#707070]">{spec.label}</dt>
                <dd className="tnum min-w-0 text-[13px] font-medium leading-snug text-[#1d1d1f]">
                  {holdUnits(spec.value)}
                </dd>
              </div>
            ))}
          </dl>

          {/*
            Delivery is the question that follows the specs, and it was a run of
            grey text with tick marks. It reads faster as labelled rows: what it
            comes in, and how it is sold.
          */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-[#707070]">
                <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                Delivery
              </p>
              <ul className="mt-2 space-y-1.5">
                {product.delivery.map((d) => (
                  <li key={d} className="flex items-start gap-1.5 text-[13px] leading-snug text-[#1d1d1f]/85">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0066cc]" aria-hidden="true" />
                    {d}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-[#707070]">
                <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                Sold by
              </p>
              <p className="mt-2 text-[13px] text-[#1d1d1f]/85">{product.unit}</p>
              <p className="mt-1 text-[12px] leading-relaxed text-[#707070]">
                Priced on volume and distance from the plant.
              </p>
            </div>
          </div>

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
                className="quiet-step inline-flex min-h-11 items-center text-[13px] font-medium text-[#0066cc] hover:text-[#0071e3]"
              >
                See how it is laid
                <ArrowUpRight className="quiet-step__arrow ml-1 h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : (
              <a
                href={`${asset("/")}#divisions`}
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

/** The opening screen: what this page is, and the three facts a buyer checks first. */
function Hero() {
  const facts = [
    { label: "Product lines", value: String(products.length).padStart(2, "0") },
    { label: "Spec rows published", value: String(products.reduce((n, p) => n + p.specs.length, 0)) },
    { label: "Answer time", value: "1 day" },
  ];
  return (
    <section className="border-b border-black/8 px-4 pb-12 pt-12 sm:px-6 sm:pb-14 sm:pt-16">
      <div className="mx-auto max-w-6xl">
        <p className="reveal-heading text-[11px] font-medium uppercase tracking-[0.14em] text-[#0066cc]">Products</p>
        <h1 className="display-tight reveal-heading mt-4 max-w-[20ch] text-[40px] font-semibold leading-[1.02] tracking-[-0.03em] text-[#1d1d1f] sm:text-[58px]">
          Every material we sell, from asphalt to waterproofing membrane.
        </h1>
        <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-[54ch] text-[16px] leading-[1.6] text-[#707070] sm:text-[18px]">
            Specs, grades and delivery terms for all six lines, published in full. Priced on volume and distance from
            the Kigali plant.
          </p>
          <dl className="flex shrink-0 gap-10 border-t border-black/8 pt-5 sm:border-0 sm:border-l sm:border-black/8 sm:pl-10 sm:pt-0">
            {facts.map((f) => (
              <div key={f.label}>
                <dd className="tnum display-tight text-[24px] font-semibold leading-none text-[#1d1d1f]">{f.value}</dd>
                <dt className="mt-1.5 text-[11px] uppercase tracking-[0.1em] text-[#707070]">{f.label}</dt>
              </div>
            ))}
          </dl>
        </div>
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
    <section className="border-t border-black/8 px-4 py-14 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#707070]">
          Before you ask
        </h2>
        {/* A list, not a <dl>: a <dl> may only contain dt/dd pairs, and a
            <details> wrapping both is neither. That is a real axe failure, not
            a technicality — screen readers announce dl contents as pairs. */}
        <ul className="mt-6 divide-y divide-black/8 border-y border-black/8">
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
                <p className="max-w-[68ch] pb-4 pr-8 pt-1 text-[15px] leading-relaxed text-[#707070]">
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

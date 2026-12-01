import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { productCategories, products, type Product, type ProductCategory } from "../config/zeolfConfig";
import { useScrollReveal } from "../hooks/useScrollReveal";
import { responsiveSrc, responsiveSrcSet } from "../lib/images";
import { asset } from "../lib/base";
import { ZeolfLockup, ZeolfMarkOnly } from "../components/ZeolfLogo";
import SiteFooter from "../components/SiteFooter";

/**
 * /products — the catalogue, in full.
 *
 * The homepage section is a teaser: five cards, a filter, and a link here. This
 * page is where someone who is actually buying goes: every spec that was
 * previously behind a drawer is on the page and readable without a click, which
 * also means it can be found by a search engine and read by a buyer on a phone
 * in the field. The drawers still exist on the homepage; this page does not
 * need them.
 *
 * Deliberately no router. The site is one bundle and one HTML shell; routing by
 * pathname keeps it that way, and Vercel's SPA rewrite already returns this
 * document for /products. The cost is that a click here is a real navigation, so
 * the landing page reloads — which is what a link to a different page should do.
 */

const REVEAL = [
  { selector: "[data-products-page] .reveal-heading", y: 18 },
  { selector: "[data-products-page] .catalogue-row", y: 20, stagger: 0.04, maxStagger: 0.18 },
];

export default function ProductsPage({ onQuote }: { onQuote: () => void }) {
  const [category, setCategory] = useState<ProductCategory>("All Products");
  useScrollReveal(REVEAL, category);

  useEffect(() => {
    document.title = "Products — Asphalt, Bitumen, Aggregates & Precast | Zeolf";
    const previous = window.location.hash;
    return () => {
      void previous;
    };
  }, []);

  const shown = category === "All Products" ? products : products.filter((p) => p.category === category);
  const groups: ProductCategory[] = category === "All Products" ? productCategories.slice(1) : [category];

  return (
    <div data-products-page className="min-h-screen bg-[#ffffff] text-[#1d1d1f]">
      {/*
        A page header, not the site nav: one action (back to the main site) and
        one function, so the sticky bar stays small on the page most likely to
        be opened on a phone.
      */}
      <header className="sticky top-0 z-40 border-b border-black/8 bg-[#ffffff]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-12 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a href={asset("/")} className="btn-press flex items-center text-[#1d1d1f]">
            <span className="sr-only">Zeolf home</span>
            <ZeolfLockup className="hidden h-[42px] w-auto sm:block" />
            <ZeolfMarkOnly className="h-6 w-auto sm:hidden" />
          </a>
          <div className="flex items-center gap-4">
            {/* The mark is a link home, but a mark is not a label: on a phone
                this is the only explicit way back to the main site. */}
            <a
              href={asset("/")}
              className="inline-flex items-center gap-1.5 text-[13px] text-[#1d1d1f]/80 hover:text-[#1d1d1f]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Back to main site</span>
              <span className="sm:hidden">Main site</span>
            </a>
            <button
              type="button"
              onClick={onQuote}
              className="btn-press inline-flex items-center gap-1.5 rounded-full bg-[#0071e3] px-4 py-1.5 text-[13px] font-medium text-white hover:bg-[#0077ed]"
            >
              Request a Quote
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="border-b border-black/8 px-4 pb-10 pt-14 sm:px-6 sm:pt-16">
          <div className="mx-auto max-w-6xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#0066cc]">Products</p>
            <h1 className="display-tight reveal-heading mt-4 max-w-[22ch] text-[40px] font-semibold leading-[1.02] tracking-[-0.03em] text-[#1d1d1f] sm:text-[56px]">
              Everything we lay, in one place.
            </h1>
            <p className="mt-6 max-w-[62ch] text-[17px] leading-[1.55] text-[#707070] sm:text-[19px]">
              Five product lines, every specification published below. Graded and tested at our plant, delivered in
              bulk across Rwanda and East Africa, priced on tonnage and distance.
            </p>

            <div
              role="tablist"
              aria-label="Filter products by category"
              className="mt-9 flex flex-wrap gap-2"
            >
              {productCategories.map((c) => {
                const active = c === category;
                return (
                  <button
                    key={c}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setCategory(c)}
                    className={`rounded-full px-4 py-2 text-[13px] font-medium transition-colors ${
                      active ? "bg-[#1d1d1f] text-white" : "bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e6e6e8]"
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="px-4 py-10 sm:px-6 sm:py-14">
          <div className="mx-auto max-w-6xl">
            {groups.map((group) => (
              <div key={group} className="mb-12 last:mb-0">
                {category === "All Products" && (
                  <h2 className="mb-5 text-[13px] font-medium uppercase tracking-[0.12em] text-[#707070]">{group}</h2>
                )}
                <div className="flex flex-col gap-4">
                  {shown
                    .filter((p) => p.category === group)
                    .map((product) => (
                      <CatalogueRow key={product.id} product={product} onQuote={onQuote} />
                    ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-black/8 bg-[#f5f5f7] px-4 py-14 sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="display-tight-sm text-[24px] font-semibold tracking-[-0.02em] text-[#1d1d1f] sm:text-[30px]">
                Need tonnage pricing?
              </h2>
              <p className="mt-2 max-w-[46ch] text-[15px] leading-relaxed text-[#707070]">
                Tell us the product, the volume and the site. Our estimating team answers within one working day.
              </p>
            </div>
            <button
              type="button"
              onClick={onQuote}
              className="btn-press inline-flex shrink-0 items-center gap-2 rounded-full bg-[#0071e3] px-6 py-3 text-[15px] font-medium text-white hover:bg-[#0077ed]"
            >
              Request a Quote
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>

      <SiteFooter onQuote={onQuote} />
    </div>
  );
}

/**
 * One product, one row.
 *
 * The homepage card shows a summary and hides the specs in a drawer. Here the
 * spec table is the point, so it is open by default — five rows of label and
 * value, stacked on a phone and two columns above lg. The photo keeps its
 * natural ratio at every width; nothing here is squeezed to fit a box.
 */
function CatalogueRow({ product, onQuote }: { product: Product; onQuote: () => void }) {
  return (
    <article
      id={product.id}
      className="catalogue-row grid overflow-hidden rounded-[28px] border border-black/8 bg-[#ffffff] lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]"
    >
      <div className="aspect-[16/10] w-full overflow-hidden bg-[#f5f5f7] lg:aspect-auto lg:h-full">
        <img
          src={responsiveSrc(product.image)}
          srcSet={responsiveSrcSet(product.image)}
          sizes="(min-width: 1024px) 300px, 100vw"
          alt={product.imageAlt}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </div>

      <div className="flex flex-col gap-5 p-6 sm:p-8">
        <div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="tnum text-[11px] font-medium uppercase tracking-[0.1em] text-[#0066cc]">
              {product.badge}
            </span>
            <span className="text-[12px] text-[#707070]">{product.category}</span>
          </div>
          <h3 className="display-tight-sm mt-2 text-[22px] font-semibold leading-snug text-[#1d1d1f] sm:text-[26px]">
            {product.name}
          </h3>
          <p className="mt-2 max-w-[62ch] text-[15px] leading-[1.55] text-[#707070]">{product.summary}</p>
        </div>

        <dl className="grid gap-x-6 gap-y-0 border-y border-black/8 sm:grid-cols-2">
          {product.specs.map((spec) => (
            <div
              key={spec.label}
              className="flex items-baseline justify-between gap-4 border-b border-black/8 py-2.5 last:border-b-0 sm:border-b sm:last:border-b"
            >
              <dt className="text-[13px] text-[#707070]">{spec.label}</dt>
              <dd className="tnum text-right text-[13px] font-medium text-[#1d1d1f]">{spec.value}</dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
            {product.delivery.map((d) => (
              <li key={d} className="flex items-center gap-1.5 text-[13px] text-[#6e6e73]">
                <Check className="h-3.5 w-3.5 shrink-0 text-[#0066cc]" aria-hidden="true" />
                {d}
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onQuote}
              className="btn-press inline-flex items-center gap-1.5 rounded-full bg-[#0071e3] px-5 py-2.5 text-[14px] font-medium text-white hover:bg-[#0077ed]"
            >
              Order in bulk
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="text-[12px] text-[#707070]">Sold by {product.unit}</span>
          </div>
        </div>
      </div>
    </article>
  );
}

import { useEffect, useMemo, useRef, useState } from "react";
import { animate, stagger } from "animejs";
import { ArrowUpRight } from "lucide-react";
import { productCategories, products, type Product, type ProductCategory } from "../config/zeolfConfig";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";
import { useScrollReveal } from "../hooks/useScrollReveal";
import { useCardPhotoMotion } from "../hooks/useCardPhotoMotion";
import { responsiveSrc, responsiveSrcSet } from "../lib/images";
import { asset } from "../lib/base";
import { quiet, quietMuted } from "../lib/controls";

const PRODUCTS_REVEAL = [
  { selector: "#products .reveal-heading", y: 20 },
  { selector: "#products .product-card", y: 22, stagger: 0.05 },
];

/** Which cards get the wide slot in the two-up top row. */
/**
 * The two cards that take the full row. Named by id so the layout is a
 * deliberate choice, but pinned to products that exist: hot-mix asphalt leads
 * because it is the flagship, and HSP 12 follows because humidity control is
 * the line this range is being built around.
 */
const LEAD_PRODUCTS = ["hma-polymer", "hsp-12"];

/**
 * Products.
 *
 * Six products have to resolve cleanly, so the grid is deliberately not a
 * uniform three-column run: two wide cards then three narrow ones fills a
 * six-column grid exactly. No ragged hole in the bottom right.
 *
 * One primary action per card. "View specs" is the action; ordering is a quiet
 * text link beside it, and the spec drawer already carries "Add to Quote
 * Inquiry". Ten equally weighted buttons became one primary plus one tertiary.
 *
 * Card internals are pinned to a shared rhythm: badge, title, summary, then a
 * border-separated footer, so the spec line and title sit on the same baseline
 * across a row no matter how long any summary runs.
 */
export default function Products({
  onViewSpecs,
  onOrder,
}: {
  onViewSpecs: (product: Product) => void;
  onOrder: (product: Product) => void;
}) {
  const [category, setCategory] = useState<ProductCategory>("All Products");
  const gridRef = useRef<HTMLDivElement>(null);
  // `category` is passed as the watch value: filtering re-mounts the cards, so
  // the triggers have to be rebuilt for the ones that just appeared.
  useScrollReveal(PRODUCTS_REVEAL, category);
  // Same watch value: filtering swaps the cards, so the photograph triggers have
  // to be rebuilt for the ones that just mounted.
  useCardPhotoMotion(gridRef, category);

  const visible = useMemo(() => {
    if (category !== "All Products") return products.filter((p) => p.category === category);
    return [
      ...LEAD_PRODUCTS.map((id) => products.find((p) => p.id === id)).filter(Boolean),
      ...products.filter((p) => !LEAD_PRODUCTS.includes(p.id)),
    ] as Product[];
  }, [category]);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || prefersReducedMotion()) return;
    const cards = grid.querySelectorAll(".product-card");
    if (cards.length === 0) return;
    animate(cards, {
      opacity: [0, 1],
      translateY: [14, 0],
      duration: 380,
      delay: stagger(50),
      easing: "outExpo",
    });
  }, [category]);

  return (
    <section id="products" className="bg-[#f5f5f7] px-4 py-16 sm:px-6 sm:py-[90px]">
      <div className="mx-auto max-w-6xl">
        <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-[#0066cc]">The range</p>
        <h2 className="reveal-heading display-tight mt-3 max-w-2xl text-[36px] font-semibold leading-[1.08] text-[#1d1d1f] sm:text-[52px]">
          Six lines, every specification published.
        </h2>
        <p className="mt-4 max-w-xl text-[17px] leading-[1.6] text-[#707070]">
          Hot-mix asphalt, kaolin clay, coal fuel and coal chemical, DIPA Ver101 and the HSP-12 waterproofing membrane.
          Sold by the ton, drum or carton, from a plant in Kicukiro with the bagging line and warehouse on the
          same site.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Product categories">
          {productCategories.map((cat) => {
            const active = cat === category;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={`btn-press inline-flex min-h-[44px] items-center rounded-full px-4 text-[13px] font-medium transition-colors ${
                  active ? "bg-[#1d1d1f] text-white" : "text-[#707070] hover:text-[#1d1d1f]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <a
          href={asset("/products")}
          className="quiet-step inline-flex min-h-11 items-center gap-1.5 text-[13px] font-medium text-[#0066cc] hover:text-[#0071e3]"
        >
          Full catalogue, every spec
          <ArrowUpRight className="quiet-step__arrow h-3.5 w-3.5" aria-hidden="true" />
        </a>
        </div>

        <div ref={gridRef} className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-6">
          {visible.map((product, index) => {
            const all = visible.length === products.length;
            const lead = all && index < 2;
            // A filtered view leaves one or two cards; give them the full row
            // rather than a lone third-width tile.
            const full = !all && visible.length === 1;
            const span = full
              ? "sm:col-span-2 xl:col-span-6"
              : lead
                ? "sm:col-span-2 xl:col-span-3"
                : all
                  ? "xl:col-span-2"
                  : "xl:col-span-3";
            // The lead cards run the full row below xl and only become halves
            // at the 6-column breakpoint, so one sizes value for every card
            // asked the browser for the wrong file on two of them.
            const imgSizes = full
              ? "(min-width: 768px) 46vw, 100vw"
              : lead
                ? "(min-width: 1280px) 568px, 100vw"
                : "(min-width: 1280px) 373px, (min-width: 640px) 50vw, 100vw";

            return (
              <article
                key={product.id}
                className={`product-card card-lift group/card flex overflow-hidden rounded-[28px] bg-[#ffffff] ${span} ${
                  full ? "flex-col md:flex-row" : "flex-col"
                }`}
              >
                <div
                  className={`photo-zoom shrink-0 overflow-hidden ${
                    full
                      ? "aspect-[16/10] md:aspect-auto md:w-[46%] md:min-h-[280px]"
                      : lead
                        ? "aspect-[16/9]"
                        : "aspect-[4/3]"
                  } ${product.image ? "" : "grid place-items-center bg-[#e8e8ed]"}`}
                >
                  {product.image ? (
                    <div data-card-photo className="h-full w-full">
                      <img
                        src={responsiveSrc(product.image)}
                        srcSet={responsiveSrcSet(product.image)}
                        sizes={imgSizes}
                        alt={product.imageAlt}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    /* No photograph for this line. Rather than borrow a stock
                       image of another company's plant, the panel says what the
                       product is: the grade marks, set in the page's own type.
                       An <img> with an empty alt would have been a blank box
                       announced to nobody; this is text, and it is readable. */
                    <span
                      aria-hidden="true"
                      className="select-none px-6 text-center text-[15px] font-medium leading-snug tracking-[0.02em] text-[#5c5c61]"
                    >
                      {product.badge}
                    </span>
                  )}
                </div>

                <div className={`flex flex-1 flex-col p-7 ${full ? "md:justify-center md:p-10" : ""}`}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="tnum text-[11px] font-medium uppercase tracking-[0.1em] text-[#0066cc]">
                      {product.badge}
                    </span>
                    <ArrowUpRight
                      className="card-lift__arrow h-4 w-4 shrink-0 text-[#707070]"
                      aria-hidden="true"
                    />
                  </div>

                  <h3
                    className={`card-lift__title display-tight-sm mt-2.5 font-semibold leading-snug text-[#1d1d1f] ${
                      full ? "text-[24px] sm:text-[30px]" : "text-[19px]"
                    }`}
                  >
                    {product.name}
                  </h3>

                  {/* Fixed line budget keeps titles and footers on one baseline per row. */}
                  <p
                    className={`mt-2 text-[14px] leading-[1.55] text-[#707070] ${
                      full ? "max-w-[46ch]" : "line-clamp-3"
                    }`}
                  >
                    {product.summary}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-4 border-t border-black/8 pt-4">
                    <button
                      type="button"
                      onClick={() => onViewSpecs(product)}
                      className={`${quiet} quiet-step`}
                    >
                      View specs
                      <ArrowUpRight className="quiet-step__arrow h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOrder(product)}
                      className={quietMuted}
                    >
                      Order bulk
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

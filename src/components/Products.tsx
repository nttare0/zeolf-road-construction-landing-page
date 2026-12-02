import { useMemo, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { productCategories, products, type Product, type ProductCategory } from "../config/zeolfConfig";
import { useScrollReveal } from "../hooks/useScrollReveal";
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

  const visible = useMemo(() => {
    if (category !== "All Products") return products.filter((p) => p.category === category);
    return [
      ...LEAD_PRODUCTS.map((id) => products.find((p) => p.id === id)).filter(Boolean),
      ...products.filter((p) => !LEAD_PRODUCTS.includes(p.id)),
    ] as Product[];
  }, [category]);

  return (
    <section id="products" className="bg-surface px-4 py-16 sm:px-6 sm:py-[90px]">
      <div className="mx-auto max-w-6xl">
        <p className="text-[14px] font-medium uppercase tracking-[0.08em] text-accent">The range</p>
        <h2 className="reveal-heading display-tight mt-3 max-w-2xl text-[36px] font-semibold leading-[1.08] text-ink sm:text-[52px]">
          Six lines, every specification published.
        </h2>
        <p className="mt-4 max-w-xl text-[17px] leading-[1.6] text-quiet">
          Hot-mix asphalt, kaolin clay, coal fuel and coal chemical, DIPA Ver101 and HSP 12 container desiccant.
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
                className={`btn-press inline-flex min-h-[44px] items-center rounded-full px-4 text-[14px] font-medium transition-colors ${
                  active ? "bg-ink text-white" : "text-quiet hover:text-ink"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <a
          href={asset("/products")}
          className="quiet-step inline-flex min-h-11 items-center gap-1.5 text-[14px] font-medium text-accent hover:text-accent"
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
            // Six cards do not divide into 2 + 3 + 1: the last one would sit
            // alone in a third of a row, which reads as a mistake. When the
            // remainder would orphan a card, it runs the full row instead.
            const orphan = all && (visible.length - 2) % 3 === 1 && index === visible.length - 1;
            const full = (!all && visible.length === 1) || orphan;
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
                style={{ animationDelay: `${index * 45}ms` }}
                className={`product-card card-lift group/card animate-card-in flex overflow-hidden rounded-[28px] bg-paper ${span} ${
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
                  } ${product.image ? "" : "grid place-items-center bg-surface"}`}
                >
                  {product.image ? (
                    <img
                      src={responsiveSrc(product.image)}
                      srcSet={responsiveSrcSet(product.image)}
                      sizes={imgSizes}
                      alt={product.imageAlt}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    /* No photograph for this line, and we will not borrow a
                       stock image of somebody else's plant. The panel carries
                       the two facts that matter instead: it is a spec card,
                       not an empty frame repeating the badge above it. */
                    <div className="flex h-full w-full flex-col justify-center p-6 text-left">
                      <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
                        Spec sheet · photo pending
                      </p>
                      <dl className="mt-4 space-y-2">
                        {product.specs.slice(0, 3).map((spec) => (
                          <div
                            key={spec.label}
                            className="flex items-baseline justify-between gap-4 border-b border-hairline/70 pb-2"
                          >
                            <dt className="text-[14px] text-muted">{spec.label}</dt>
                            <dd className="text-right text-[14px] font-medium text-ink">
                              {spec.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}
                </div>

                <div className={`flex flex-1 flex-col p-7 ${full ? "md:justify-center md:p-10" : ""}`}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="tnum text-[12px] font-medium uppercase tracking-[0.08em] text-accent">
                      {product.badge}
                    </span>
                    <ArrowUpRight
                      className="card-lift__arrow h-4 w-4 shrink-0 text-quiet"
                      aria-hidden="true"
                    />
                  </div>

                  <h3
                    className={`card-lift__title display-tight-sm mt-2.5 font-semibold leading-snug text-ink ${
                      full ? "text-[24px] sm:text-[30px]" : "text-[19px]"
                    }`}
                  >
                    {product.name}
                  </h3>

                  {/* Fixed line budget keeps titles and footers on one baseline per row. */}
                  <p
                    className={`mt-2 text-[14px] leading-[1.55] text-quiet ${
                      full ? "max-w-[46ch]" : ""
                    }`}
                  >
                    {product.summary}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-4 border-t border-hairline pt-4">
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

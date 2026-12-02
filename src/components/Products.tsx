import { useEffect, useMemo, useRef, useState } from "react";
import { animate, stagger } from "animejs";
import { ArrowUpRight } from "lucide-react";
import { productCategories, products, type Product, type ProductCategory } from "../config/zeolfConfig";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";
import { useScrollReveal } from "../hooks/useScrollReveal";
import { useCardPhotoMotion } from "../hooks/useCardPhotoMotion";
import { responsiveSrc, responsiveSrcSet } from "../lib/images";
import { useMediaQuery } from "../hooks/useMediaQuery";
import ScrollStack, { ScrollStackItem } from "./reactbits/ScrollStack";
import { asset } from "../lib/base";
import { quiet, quietMuted } from "../lib/controls";

const PRODUCTS_REVEAL = [
  { selector: "#products .reveal-heading", y: 20 },
  { selector: "#products .product-card", y: 22, stagger: 0.05 },
];

/**
 * Which products lead the run. Named by id so the order is a deliberate choice,
 * but pinned to products that exist: hot-mix asphalt leads because it is the
 * flagship, and HSP-12 follows because humidity control is the line this range
 * is being built around. Order only — every card is the same size.
 */
const LEAD_PRODUCTS = ["hma-polymer", "hsp-12"];

/**
 * Products.
 *
 * Six identical cards: three across at xl, two at sm, one on a phone, each with
 * the same 4:3 photograph and the same title and summary budget, so the row
 * reads as one range rather than a hero plus a remainder. A wide lead card
 * made the first two products look like a different class of thing, and the
 * four behind them looked like footnotes.
 *
 * One primary action per card. "View specs" is the action; ordering is a quiet
 * text link beside it, and the spec drawer already carries "Add to Quote
 * Inquiry". Ten equally weighted buttons became one primary plus one tertiary.
 *
 * Card internals are pinned to a shared rhythm: badge, title, summary, then a
 * border-separated footer, so the spec line and title sit on the same baseline
 * across a row no matter how long any summary runs.
 */
/**
 * One product card.
 *
 * Split out of the grid so the same card can be laid out twice: as a tile in
 * the desktop grid, and as a sheet in the small-screen scroll stack. Nothing
 * inside it knows which one it is in.
 */
function ProductCard({
  product,
  onViewSpecs,
  onOrder,
  className = "",
}: {
  product: Product;
  onViewSpecs: (product: Product) => void;
  onOrder: (product: Product) => void;
  className?: string;
}) {
  return (
    <article
      className={`product-card card-lift group/card flex flex-col overflow-hidden rounded-[28px] bg-[#ffffff] ${className}`}
    >
      <div
        className={`photo-zoom shrink-0 overflow-hidden aspect-[4/3] ${
          product.image ? "" : "grid place-items-center bg-[#e8e8ed]"
        }`}
      >
        {product.image ? (
          <div data-card-photo className="h-full w-full">
            <img
              src={responsiveSrc(product.image)}
              srcSet={responsiveSrcSet(product.image)}
              sizes="(min-width: 1280px) 373px, (min-width: 640px) 50vw, 100vw"
              alt={product.imageAlt}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </div>
        ) : (
          /* No photograph for this line. Rather than borrow a stock image of
             another company's plant, the panel says what the product is: the
             grade marks, set in the page's own type. An <img> with an empty
             alt would have been a blank box announced to nobody; this is text,
             and it is readable. */
          <span
            aria-hidden="true"
            className="select-none px-6 text-center text-[15px] font-medium leading-snug tracking-[0.02em] text-[#5c5c61]"
          >
            {product.badge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-7">
        {/* One line of badge always: a wrapped badge made cards in the same row
            sit 6px apart in height. */}
        <div className="flex min-w-0 items-center justify-between gap-3">
          <span className="tnum min-w-0 truncate text-[11px] font-medium uppercase tracking-[0.1em] text-[#0066cc]">
            {product.badge}
          </span>
          <ArrowUpRight className="card-lift__arrow h-4 w-4 shrink-0 text-[#707070]" aria-hidden="true" />
        </div>

        {/* Two lines of title, three of summary, always — the space is
            reserved rather than left to the copy, so every card breaks in the
            same place. */}
        <h3 className="card-lift__title display-tight-sm mt-2.5 line-clamp-2 min-h-[2.75em] text-[19px] font-semibold leading-snug text-[#1d1d1f]">
          {product.name}
        </h3>

        <p className="mt-2 line-clamp-3 min-h-[4.65em] text-[14px] leading-[1.55] text-[#707070]">
          {product.cardSummary ?? product.summary}
        </p>

        <div className="mt-auto flex items-center justify-between gap-4 border-t border-black/8 pt-4">
          <button type="button" onClick={() => onViewSpecs(product)} className={`${quiet} quiet-step`}>
            View specs
            <ArrowUpRight className="quiet-step__arrow h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => onOrder(product)} className={quietMuted}>
            Order bulk
          </button>
        </div>
      </div>
    </article>
  );
}

export default function Products({
  onViewSpecs,
  onOrder,
}: {
  onViewSpecs: (product: Product) => void;
  onOrder: (product: Product) => void;
}) {
  const [category, setCategory] = useState<ProductCategory>("All Products");
  // The scroll stack is the phone composition only; from 640px up the grid is
  // the layout the range was designed around.
  const stacked = useMediaQuery("(max-width: 639px)");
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
        <h2 className="reveal-heading display-tight max-w-2xl text-[36px] font-semibold leading-[1.08] text-[#1d1d1f] sm:text-[52px]">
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

        {/*
          Two compositions, chosen by width rather than one markup bent into
          both. Above 640px the six cards are a uniform grid; on a phone a
          1-up column of 537px cards is a feed, so they pin and stack instead.
        */}
        <div ref={gridRef} className="mt-8">
          {stacked ? (
            <ScrollStack>
              {visible.map((product) => (
                <ScrollStackItem key={product.id}>
                  <ProductCard product={product} onViewSpecs={onViewSpecs} onOrder={onOrder} />
                </ScrollStackItem>
              ))}
            </ScrollStack>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onViewSpecs={onViewSpecs}
                  onOrder={onOrder}
                  // A filter can leave a single product. Every card is one
                  // column, so a lone card is centred rather than hanging off
                  // the left edge with two empty columns beside it.
                  className={visible.length === 1 ? "xl:col-start-2" : ""}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

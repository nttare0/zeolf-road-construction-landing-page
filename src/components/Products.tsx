import { useEffect, useMemo, useRef, useState } from "react";
import { loadEffects } from "../lib/effects";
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
 * The categories as a sentence: "Asphalt, chemicals & fuels, industrial
 * minerals and humidity control".
 *
 * Built from the config rather than typed, because the sentence sits under a
 * heading that used to count the range. A hand-typed roll-call goes stale the
 * first time a line is added; this cannot.
 */
const categoryRun = (() => {
  const names = productCategories.slice(1).map((c, i) => (i === 0 ? c : c.toLowerCase()));
  if (names.length < 2) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
})();

/**
 * Products.
 *
 * Uniform cards: three across at xl, two at sm, one on a phone, each with the
 * same 4:3 photograph and the same title and summary budget, so the row reads as
 * one range rather than a hero plus a remainder. The grid counts nothing, so a
 * seventh line joins it without a layout decision. A wide lead card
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
        className={`photo-zoom relative shrink-0 overflow-hidden aspect-[4/3] ${
          product.image ? "" : "flex items-center justify-center bg-[#e8e8ed]"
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
             another company's plant, the panel says what the product is — but
             one line of grey text centred in a 4:3 rectangle was mostly empty
             space, and two of those sat side by side in the grid. It now reads
             as a sample label instead: the shelf in the corner, the identifying
             mark set large, the grade beneath it. Every word is a fact already
             published in the spec table; nothing is dressed up to look like a
             photograph of something Zeolf has not photographed. Both greys are
             set for the panel's own background, not for white: on #e8e8ed the
             usual #6e6e73 is 4.15:1, so the corner label is #5c5c61 (5.44:1). */
          <>
            <span
              aria-hidden="true"
              className="absolute left-7 top-6 select-none text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5c5c61]"
            >
              {product.category}
            </span>
            <span aria-hidden="true" className="select-none px-9 text-center">
              <span className="block text-[19px] font-semibold leading-[1.2] tracking-[-0.01em] text-[#1d1d1f]">
                {product.badge.split(" · ")[0]}
              </span>
              {product.badge.includes(" · ") ? (
                <span className="mt-2.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#515154]">
                  {product.badge.split(" · ")[1]}
                </span>
              ) : null}
            </span>
          </>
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

/**
 * The way out of the teaser and into the catalogue page.
 *
 * This used to be 13px blue text tucked into the corner of the filter row,
 * where it read as one more filter chip — so the one control in the section
 * whose job is to leave the page looked like the thing that changes it. It is
 * now a bordered control at 48px with the destination written on it, because a
 * customer should not have to spend a click finding out where the arrow goes.
 */
function CatalogueLink({ className = "" }: { className?: string }) {
  return (
    <a
      href={asset("/products")}
      className={`btn-press group/cat flex w-full items-center justify-between gap-3 rounded-2xl border border-black/15 bg-[#ffffff] px-4 py-3 text-left text-[14px] font-medium text-[#1d1d1f] transition-colors duration-200 ease-[var(--ease-out)] hover:border-black/35 sm:inline-flex sm:min-h-12 sm:w-auto sm:justify-start sm:gap-2.5 sm:rounded-full sm:py-0 ${className}`}
    >
      {/*
        Two compositions, because the single line broke on a phone. At 390px the
        label and the tag together are wider than the screen, so both wrapped:
        a 100px-tall pill with four lines of text inside it — the screenshot is
        what caught it, the markup read fine. Below sm the label and the tag
        stack; from sm they sit side by side in the pill.
      */}
      <span className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:gap-2.5">
        {/* Two words, because the tag beside it already says which page this
            leads to and the arrow says it leaves this one. */}
        <span>Full catalogue</span>
        {/* The tag is the whole point: it names the destination before the click,
            in the same word the site's own nav uses for that page. 11px and
            #5c5c61: at 10px on #f0f0f2 this measured 4.46:1, four hundredths
            under AA. */}
        <span className="self-start rounded-full bg-[#f0f0f2] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5c5c61] sm:self-auto">
          Products page
        </span>
      </span>
      <ArrowUpRight
        className="h-4 w-4 shrink-0 text-[#6e6e73] transition-transform duration-200 ease-[var(--ease-out)] group-hover/cat:-translate-y-0.5 group-hover/cat:translate-x-0.5"
        aria-hidden="true"
      />
    </a>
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
  // the triggers have to be rebuilt for the ones that just appeared. The
  // composition is in there too, because the two layouts measure differently —
  // the stack is three times as tall as the grid, and a trigger built against
  // one of them is wrong in the other. It flips once, after hydration, when the
  // media query answers for the first time.
  const watch = `${category}|${stacked ? "stack" : "grid"}`;
  useScrollReveal(PRODUCTS_REVEAL, watch);
  // Same watch value: filtering swaps the cards, so the photograph triggers have
  // to be rebuilt for the ones that just mounted.
  useCardPhotoMotion(gridRef, watch);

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

    // anime.js arrives after the first paint (src/lib/effects.ts). The cards are
    // readable in the meantime — they are only ever animated *into* the state
    // the markup already has.
    let cancelled = false;
    void loadEffects().then(({ anime, stagger }) => {
      if (cancelled) return;
      anime(cards, {
        opacity: [0, 1],
        translateY: [14, 0],
        duration: 380,
        delay: stagger(50),
        easing: "outExpo",
      });
    });

    return () => {
      cancelled = true;
    };
  }, [category]);

  return (
    <section id="products" className="bg-[#f5f5f7] px-4 py-16 sm:px-6 sm:py-[90px]">
      <div className="mx-auto max-w-6xl">
        {/* The heading used to count the range ("Six lines"). A count in a
            headline is a promise to edit the headline every time the range
            grows, and it reads as a closed catalogue to a buyer who sells
            something Zeolf could carry. The parallel — every line, every
            specification — is the claim that stays true. */}
        <h2 className="reveal-heading display-tight max-w-2xl text-[36px] font-semibold leading-[1.08] text-[#1d1d1f] sm:text-[52px]">
          Every line, every specification published.
        </h2>
        {/* Also no longer a hand-typed roll-call of the six names: it is built
            from the categories in the config, so a line added there cannot
            leave this sentence claiming a range that no longer matches. */}
        <p className="mt-4 max-w-xl text-[17px] leading-[1.6] text-[#707070]">
          {categoryRun} — made and bagged at a plant in Kicukiro, with the warehouse on the same site.
        </p>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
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

        <CatalogueLink />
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

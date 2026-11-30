import { useEffect, useMemo, useRef, useState } from "react";
import { animate, stagger } from "animejs";
import { ArrowRight, FileText } from "lucide-react";
import { productCategories, products, type Product, type ProductCategory } from "../config/zeolfConfig";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";

/**
 * Apple product-lineup section. Category pills filter the grid;
 * Anime.js staggers the filtered cards in (transform + opacity only).
 * Specs open in the drawer; Order Bulk opens the quote drawer.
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

  const visible = useMemo(
    () => (category === "All Products" ? products : products.filter((p) => p.category === category)),
    [category],
  );

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || prefersReducedMotion()) return;
    const cards = grid.querySelectorAll(".product-card");
    if (cards.length === 0) return;
    animate(cards, {
      opacity: [0, 1],
      translateY: [16, 0],
      scale: [0.97, 1],
      duration: 420,
      delay: stagger(60),
      easing: "outExpo",
    });
  }, [category]);

  return (
    <section id="products" className="bg-[#fbfbfd] px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="display-tight max-w-2xl text-[36px] font-semibold leading-[1.08] text-[#1d1d1f] sm:text-[52px]">
          Zeolf Road Construction Products
        </h2>
        <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-[#656565]">
          Asphalt mixes, bitumen, aggregates and precast drainage — graded, tested and delivered in bulk across Rwanda and East Africa.
        </p>

        <div className="mt-10 flex flex-wrap gap-2" role="tablist" aria-label="Product categories">
          {productCategories.map((cat) => {
            const active = cat === category;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={`btn-press rounded-full px-5 py-2 text-[14px] font-medium ${
                  active ? "bg-[#1d1d1f] text-white" : "bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e8e8ed]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div ref={gridRef} className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((product) => (
            <article
              key={product.id}
              className="product-card hover-lift flex flex-col overflow-hidden rounded-3xl bg-[#f5f5f7]"
            >
              <div className="photo-zoom aspect-[4/3] overflow-hidden bg-white ring-1 ring-black/5">
                <img src={product.image} alt={product.imageAlt} className="h-full w-full object-cover" loading="lazy" />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <span className="tnum w-fit rounded-full bg-[#0071e3]/10 px-3 py-1 text-[12px] font-semibold text-[#0071e3]">
                  {product.badge}
                </span>
                <h3 className="display-tight-sm mt-3 text-[20px] font-semibold leading-snug text-[#1d1d1f]">
                  {product.name}
                </h3>
                <p className="mt-2 flex-1 text-[14px] leading-relaxed text-[#656565]">{product.summary}</p>
                <div className="mt-6 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onViewSpecs(product)}
                    className="btn-press inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#0071e3] px-4 py-2.5 text-[14px] font-medium text-[#0071e3] hover:bg-[#0071e3]/5"
                  >
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    View Specs
                  </button>
                  <button
                    type="button"
                    onClick={() => onOrder(product)}
                    className="btn-press inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0071e3] px-4 py-2.5 text-[14px] font-medium text-white hover:bg-[#0077ed]"
                  >
                    Order Bulk
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

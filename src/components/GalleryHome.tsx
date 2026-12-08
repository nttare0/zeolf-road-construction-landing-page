import { brand, divisions, products, projects, type Product } from "../config/zeolfConfig";
import { asset } from "../lib/base";
import RoadAnatomy from "./RoadAnatomy";

const primary = "inline-flex min-h-11 items-center justify-center rounded-full bg-[#0071e3] px-6 text-[14px] font-medium text-white hover:bg-[#0077ed]";
const secondary = "inline-flex min-h-11 items-center justify-center rounded-full border border-[#0071e3] px-6 text-[14px] font-medium text-[#0066cc] hover:bg-[#0071e3] hover:text-white";

function ProductPanel({ product, featured, onViewSpecs, onOrder }: {
  product: Product;
  featured?: boolean;
  onViewSpecs: (product: Product) => void;
  onOrder: (product: Product) => void;
}) {
  return (
    <article className={`flex flex-col items-center bg-[#f5f5f7] px-6 text-center ${featured ? "min-h-[420px] justify-center py-20 sm:min-h-[500px]" : "min-h-[360px] justify-center py-16"}`}>
      <p className="text-[13px] font-medium text-[#6e6e73]">{product.category}</p>
      <h3 className={`mt-2 max-w-[20ch] font-semibold leading-[1.08] tracking-[-0.025em] ${featured ? "text-[38px] sm:text-[52px]" : "text-[32px] sm:text-[40px]"}`}>{product.name}</h3>
      <p className="mt-3 max-w-[45ch] text-[16px] leading-[1.45] text-[#424245] sm:text-[18px]">{product.summary}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => onViewSpecs(product)} className={primary}>View specs</button>
        <button type="button" onClick={() => onOrder(product)} className={secondary}>Request a quote</button>
      </div>
    </article>
  );
}

export default function GalleryHome({ onViewSpecs, onOrder, onQuote }: {
  onViewSpecs: (product: Product) => void;
  onOrder: (product: Product) => void;
  onQuote: () => void;
}) {
  const visibleDivisions = divisions.filter((division) => !division.hiddenFromHomepage);
  return (
    <main className="gallery-home bg-white">
      <section id="top" className="flex min-h-[520px] flex-col items-center justify-center bg-[#f5f5f7] px-6 pb-20 pt-32 text-center sm:min-h-[580px]">
        <p className="text-[14px] font-medium text-[#6e6e73]">{brand.name} · {brand.region}</p>
        <h1 className="mt-4 max-w-[18ch] text-[44px] font-semibold leading-[1.04] tracking-[-0.035em] sm:text-[64px]">{brand.heroHeadline}</h1>
        <p className="mt-4 max-w-[52ch] text-[19px] leading-[1.4] text-[#424245] sm:text-[22px]">Materials for the work that moves us forward.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <a href="#products" className={primary}>Explore products</a>
          <a href="#projects" className={secondary}>See our projects</a>
        </div>
      </section>

      <section id="products" aria-labelledby="products-heading" className="pt-3">
        <div className="bg-white px-6 py-12 text-center sm:py-16">
          <p className="text-[13px] font-medium text-[#6e6e73]">The range</p>
          <h2 id="products-heading" className="mt-2 text-[36px] font-semibold tracking-[-0.03em] sm:text-[48px]">Materials for more.</h2>
          <p className="mt-2 text-[17px] text-[#424245]">{products.length} product lines. One place to start.</p>
          <a href={asset("/products")} className="mt-4 inline-flex min-h-11 items-center text-[15px] text-[#0066cc] hover:underline">Explore the full catalogue ›</a>
        </div>
        <div className="space-y-3">
          {products.slice(0, 2).map((product) => <ProductPanel key={product.id} product={product} featured onViewSpecs={onViewSpecs} onOrder={onOrder} />)}
        </div>
        <div className="grid gap-3 px-3 pt-3 md:grid-cols-2">
          {products.slice(2).map((product) => <ProductPanel key={product.id} product={product} onViewSpecs={onViewSpecs} onOrder={onOrder} />)}
        </div>
      </section>

      <div className="mt-3"><RoadAnatomy /></div>

      <section id="projects" className="mt-3 bg-[#f5f5f7] px-4 py-20 text-center sm:px-6 sm:py-24">
        <p className="text-[13px] font-medium text-[#6e6e73]">Where it has been used</p>
        <h2 className="mt-2 text-[38px] font-semibold tracking-[-0.03em] sm:text-[52px]">Featured projects.</h2>
        <p className="mx-auto mt-3 max-w-xl text-[18px] text-[#424245]">A closer look at the roads behind our materials.</p>
        <div className="mx-auto mt-10 grid max-w-6xl gap-3 md:grid-cols-3">
          {projects.map((project) => (
            <article key={project.id} className="flex min-h-[280px] flex-col items-center justify-center bg-white px-6 py-10">
              <p className="text-[13px] text-[#6e6e73]">{project.kind}</p>
              <h3 className="mt-3 text-[25px] font-semibold leading-tight tracking-[-0.02em]">{project.title}</h3>
              <p className="mt-3 max-w-[38ch] text-[14px] leading-relaxed text-[#6e6e73]">{project.summary}</p>
              <p className="mt-5 text-[14px] font-medium">{project.stats.map((stat) => `${stat.label}: ${stat.value}`).join(" · ")}</p>
            </article>
          ))}
        </div>
        <button type="button" onClick={onQuote} className={`${primary} mt-8`}>Request a quote</button>
      </section>

      <section id="divisions" className="px-3 py-20 text-center">
        <h2 className="text-[38px] font-semibold tracking-[-0.03em] sm:text-[48px]">What we build.</h2>
        <p className="mt-2 text-[18px] text-[#424245]">{visibleDivisions.length} divisions, one standard.</p>
        <div className="mx-auto mt-10 grid max-w-6xl gap-3 md:grid-cols-2">
          {visibleDivisions.map((division) => (
            <article id={division.id} key={division.id} className="flex min-h-[330px] flex-col items-center justify-center bg-[#f5f5f7] px-7 py-12">
              <h3 className="text-[30px] font-semibold leading-tight tracking-[-0.025em]">{division.title}</h3>
              <p className="mt-3 max-w-[42ch] text-[16px] leading-relaxed text-[#424245]">{division.summary}</p>
              <a href={division.category ? `${asset("/products")}?category=${encodeURIComponent(division.category)}#catalogue` : `${asset("/products")}#catalogue`} className="mt-5 inline-flex min-h-11 items-center text-[15px] text-[#0066cc] hover:underline">{division.specLabel} ›</a>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

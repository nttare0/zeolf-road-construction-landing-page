import { useEffect, useState } from "react";
import { Menu, X, ChevronRight } from "lucide-react";
import { brand, divisions, productCategories, products, projects, type Product } from "./config/zeolfConfig";
import { currentPath } from "./lib/base";
import { applyHead } from "./lib/head";
import { ORIGIN, organisationSchema, pageSeo, servicesSchema, webPageSchema } from "./lib/schema";

const categories = productCategories.filter((category) => category !== "All Products");
const categorySlug = (category: string) => category.toLowerCase().replace(/ & /g, "-").replace(/\s+/g, "-");
const categoryUrl = (category: string) => `/products/${categorySlug(category)}`;
const navLinks = [
  { label: "Store", href: "/products" },
  ...categories.map((category) => ({ label: category, href: categoryUrl(category) })),
  { label: "Projects", href: "/projects" },
  { label: "What we build", href: "/divisions" },
  { label: "Contact", href: "/contact" },
];
// Illustrative cut-outs, not photographs of Zeolf's stock.
const productArtwork: Record<string, string> = {
  "hma-polymer": "/images/gallery/asphalt.webp",
  "kaolin-clay": "/images/gallery/kaolin.webp",
  "hsp-12": "/images/gallery/desiccant.webp",
};

const pill = "inline-flex min-h-10 items-center justify-center rounded-full bg-[#0071e3] px-5 text-[14px] font-medium text-white hover:bg-[#0077ed]";
const outline = "inline-flex min-h-10 items-center justify-center rounded-full border border-[#0071e3] px-5 text-[14px] text-[#0066cc] hover:bg-[#0071e3] hover:text-white";

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 bg-[#1d1d1f] text-white">
      <nav aria-label="Main navigation" className="mx-auto flex h-12 max-w-6xl items-center justify-between px-5">
        <a href="/" className="text-[19px] font-semibold tracking-[-0.04em]" aria-label="Zeolf home">zeolf</a>
        <div className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => <a key={link.href} href={link.href} className="text-[12px] text-white/80 hover:text-white">{link.label}</a>)}
        </div>
        <button className="flex h-11 w-11 items-center justify-center lg:hidden" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={21} /> : <Menu size={21} />}</button>
      </nav>
      {open && <nav aria-label="Mobile navigation" className="border-t border-white/10 px-6 pb-6 pt-3 lg:hidden"><ul>{navLinks.map((link) => <li key={link.href}><a className="block py-3 text-[17px] font-medium" href={link.href}>{link.label}</a></li>)}</ul></nav>}
    </header>
  );
}

function Footer() {
  return <footer className="bg-[#f5f5f7] px-6 py-12 text-[#6e6e73]"><div className="mx-auto max-w-6xl">
    <div className="grid grid-cols-2 gap-8 border-b border-black/10 pb-10 sm:grid-cols-3">
      <div><h2 className="mb-3 text-[12px] font-semibold text-[#1d1d1f]">Explore</h2><ul className="space-y-2">{navLinks.slice(0, 5).map((l) => <li key={l.href}><a className="text-[12px] hover:underline" href={l.href}>{l.label}</a></li>)}</ul></div>
      <div><h2 className="mb-3 text-[12px] font-semibold text-[#1d1d1f]">Zeolf</h2><ul className="space-y-2">{navLinks.slice(5).map((l) => <li key={l.href}><a className="text-[12px] hover:underline" href={l.href}>{l.label}</a></li>)}{divisions.map((d) => <li key={d.id}><a className="text-[12px] hover:underline" href={`/divisions#${d.id}`}>{d.title}</a></li>)}</ul></div>
      <div><h2 className="mb-3 text-[12px] font-semibold text-[#1d1d1f]">Contact</h2><p className="text-[12px]">{brand.address}</p><a className="mt-2 block text-[12px] hover:underline" href={`mailto:${brand.email}`}>{brand.email}</a><a className="mt-2 block text-[12px] hover:underline" href={`tel:${brand.phone}`}>{brand.phoneDisplay}</a></div>
    </div>
    <p className="pt-5 text-[12px]">© {new Date().getFullYear()} {brand.legalName}. All rights reserved.</p>
  </div></footer>;
}

function ProductCard({ product }: { product: Product }) {
  return <article id={product.id} className="scroll-mt-20 flex min-h-[300px] flex-col rounded-[28px] bg-white p-7 sm:p-8">
    <p className="text-[12px] font-medium text-[#6e6e73]">{product.category}</p>
    <h3 className="mt-3 text-[25px] font-semibold leading-tight tracking-[-0.025em]">{product.name}</h3>
    <p className="mt-3 text-[15px] leading-relaxed text-[#6e6e73]">{product.summary}</p>
    {productArtwork[product.id] && <img src={productArtwork[product.id]} alt={`Illustration of ${product.name}`} loading="lazy" className="mx-auto my-5 h-44 w-full object-contain" />}
    <details className="mt-auto pt-6"><summary className="cursor-pointer text-[14px] font-medium text-[#0066cc]">View specifications</summary>
      {product.specSource && <p className="mt-4 text-[12px] leading-relaxed text-[#6e6e73]">{product.specSource}</p>}
      <dl className="mt-4 divide-y divide-black/10 border-t border-black/10">{product.specs.map((spec) => <div key={spec.label} className="flex justify-between gap-4 py-3 text-[13px]"><dt className="text-[#6e6e73]">{spec.label}</dt><dd className="text-right">{spec.value}</dd></div>)}</dl>
      <p className="mt-4 text-[13px] text-[#6e6e73]">{product.delivery.join(" · ")}</p>
    </details>
  </article>;
}

function Home() {
  const visibleDivisions = divisions.filter((d) => !d.hiddenFromHomepage);
  return <main>
    <section id="top" aria-label="Discover Zeolf" className="home-mosaic">
      <div className="mosaic-cell mosaic-asphalt" aria-hidden="true"><img src="/images/gallery/asphalt.webp" alt="" fetchPriority="high" /></div>
      <div className="mosaic-cell mosaic-mineral" aria-hidden="true"><img src="/images/gallery/kaolin.webp" alt="" fetchPriority="high" /></div>
      <div className="mosaic-cell mosaic-mark" aria-hidden="true"><span>z.</span></div>
      <div className="mosaic-cell mosaic-pouch" aria-hidden="true"><img src="/images/gallery/desiccant.webp" alt="" fetchPriority="high" /></div>
      <div className="mosaic-cell mosaic-detail" aria-hidden="true"><span>Made for<br />what’s next.</span></div>
      <div className="mosaic-copy">
        <h1>{brand.heroHeadline}</h1>
        <p>Materials for the work that moves us forward.</p>
        <a href="/products" className={`${pill} mt-6`}>Explore the store</a>
      </div>
      <div className="mosaic-cell mosaic-last" aria-hidden="true"><img src="/images/gallery/asphalt.webp" alt="" /></div>
    </section>
    <section id="products" className="mt-3 flex min-h-[460px] flex-col items-center justify-center bg-[#f5f5f7] px-6 py-16 text-center">
      <h2 className="text-[38px] font-semibold tracking-[-0.03em] sm:text-[52px]">Materials for more.</h2><p className="mt-2 text-[20px]">{products.length} product lines. One place to start.</p>
      <a href="/products" className={`${pill} mt-6`}>Explore the range</a>
      <img src="/images/gallery/desiccant.webp" alt="Illustrative desiccant pouch" loading="lazy" className="mt-8 h-56 w-full object-contain" />
    </section>
    <section id="projects" className="mt-3 bg-[#f5f5f7] px-6 py-20 text-center"><h2 className="text-[38px] font-semibold tracking-[-0.03em] sm:text-[48px]">Featured projects.</h2><p className="mt-2 text-[18px]">The roads behind our materials.</p>
      <div className="mx-auto mt-9 grid max-w-6xl gap-3 md:grid-cols-3">{projects.map((project) => <article key={project.id} className="overflow-hidden rounded-[28px] bg-white pb-8"><img src={project.image} alt={`${project.imageAlt} (illustrative)`} loading="lazy" className="h-48 w-full object-cover" /><div className="px-6 pt-6"><p className="text-[13px] text-[#6e6e73]">{project.kind}</p><h3 className="mt-2 text-[22px] font-semibold">{project.title}</h3><p className="mt-3 text-[14px] text-[#6e6e73]">{project.length} · {project.completion}</p></div></article>)}</div>
      <a href="/projects" className={`${outline} mt-8`}>Explore projects</a>
    </section>
    <section id="divisions" className="mx-3 mt-3 grid gap-3 md:grid-cols-2">{visibleDivisions.map((division) => <article id={division.id} key={division.id} className="flex min-h-[320px] flex-col items-center justify-center bg-[#f5f5f7] px-6 py-14 text-center"><h2 className="text-[30px] font-semibold tracking-[-0.02em]">{division.title}</h2><p className="mt-3 max-w-[38ch] text-[16px] leading-relaxed text-[#6e6e73]">{division.summary}</p><a href="/divisions" className={`${outline} mt-6`}>Learn more</a></article>)}</section>
  </main>;
}

function Store() {
  return <main className="min-h-screen bg-[#f5f5f7] pb-24"><div className="mx-auto max-w-6xl px-5 pt-16 sm:px-8 sm:pt-24">
    <h1 className="text-[42px] font-semibold tracking-[-0.035em] sm:text-[52px]">Store<span className="text-[#6e6e73]">. Materials for the work ahead.</span></h1>
    <nav aria-label="Product categories" className="mt-10 flex flex-wrap gap-x-6 gap-y-2">{categories.map((category) => <a key={category} href={categoryUrl(category)} className="py-2 text-[14px] font-medium hover:text-[#0066cc]">{category}</a>)}</nav>
    <section id="catalogue" className="mt-16"><h2 className="text-[26px] font-semibold tracking-[-0.025em]">The range. <span className="text-[#6e6e73]">Explore all {products.length} product lines.</span></h2><div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div></section>
    <section className="mt-20"><h2 className="text-[26px] font-semibold tracking-[-0.025em]">Shop by category. <span className="text-[#6e6e73]">Find what you need.</span></h2><div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{categories.map((category) => <a key={category} href={categoryUrl(category)} className="flex min-h-[160px] flex-col justify-between rounded-[28px] bg-white p-7 hover:text-[#0066cc]"><span className="text-[21px] font-semibold">{category}</span><ChevronRight size={20} aria-hidden="true" /></a>)}</div></section>
  </div></main>;
}

function CategoryPage({ category }: { category: string }) {
  const shown = products.filter((product) => product.category === category);
  return <main id="catalogue" className="min-h-screen bg-[#f5f5f7] px-5 pb-24 pt-16 sm:px-8 sm:pt-24"><div className="mx-auto max-w-6xl"><a href="/products" className="text-[14px] text-[#0066cc] hover:underline">‹ Store</a><h1 className="mt-6 text-[42px] font-semibold tracking-[-0.035em] sm:text-[52px]">{category}<span className="text-[#6e6e73]">. Explore the range.</span></h1><p className="mt-4 text-[16px] text-[#6e6e73]">{shown.length} {shown.length === 1 ? "product" : "products"}</p><div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{shown.map((product) => <ProductCard key={product.id} product={product} />)}</div></div></main>;
}

function ProjectsPage() {
  return <main className="min-h-screen bg-[#f5f5f7] px-5 py-20 sm:px-8"><div className="mx-auto max-w-6xl"><h1 className="text-[44px] font-semibold tracking-[-0.03em] sm:text-[56px]">Projects<span className="text-[#6e6e73]">. Built to connect.</span></h1><div className="mt-12 grid gap-5 md:grid-cols-2">{projects.map((p) => <article id={p.id} key={p.id} className="rounded-[28px] bg-white p-8 sm:p-10"><p className="text-[13px] text-[#6e6e73]">{p.kind}</p><h2 className="mt-3 text-[28px] font-semibold tracking-[-0.025em]">{p.title}</h2><p className="mt-4 text-[15px] leading-relaxed text-[#6e6e73]">{p.summary}</p><p className="mt-6 text-[14px]">{p.length} · {p.terrain} · {p.completion}</p></article>)}</div></div></main>;
}

function DivisionsPage() {
  return <main className="min-h-screen bg-[#f5f5f7] px-5 py-20 sm:px-8"><div className="mx-auto max-w-6xl"><h1 className="text-[44px] font-semibold tracking-[-0.03em] sm:text-[56px]">What we build<span className="text-[#6e6e73]">. Made to last.</span></h1><div className="mt-12 grid gap-5 md:grid-cols-2">{divisions.map((d) => <article id={d.id} key={d.id} className="scroll-mt-20 rounded-[28px] bg-white p-8 sm:p-10"><h2 className="text-[28px] font-semibold tracking-[-0.025em]">{d.title}</h2><p className="mt-4 text-[15px] leading-relaxed text-[#6e6e73]">{d.summary}</p><ul className="mt-5 space-y-2 text-[14px]">{d.points.map((point) => <li key={point}>{point}</li>)}</ul><a href={d.category ? categoryUrl(d.category) : "/products"} className="mt-6 inline-block text-[14px] text-[#0066cc] hover:underline">{d.specLabel} ›</a></article>)}</div></div></main>;
}

function ContactPage() {
  return <main className="min-h-[65vh] bg-[#f5f5f7] px-6 py-24"><div className="mx-auto max-w-6xl"><h1 className="text-[44px] font-semibold tracking-[-0.03em] sm:text-[56px]">Contact<span className="text-[#6e6e73]">. Get in touch.</span></h1><div className="mt-12 max-w-xl rounded-[28px] bg-white p-8"><p className="text-[18px] font-semibold">{brand.name}</p><p className="mt-3 text-[15px] text-[#6e6e73]">{brand.address}</p><a href={`mailto:${brand.email}`} className="mt-4 block text-[15px] text-[#0066cc]">{brand.email}</a><a href={`tel:${brand.phone}`} className="mt-2 block text-[15px] text-[#0066cc]">{brand.phoneDisplay}</a></div></div></main>;
}

export default function App() {
  const path = currentPath();
  const category = categories.find((item) => categoryUrl(item) === path);
  const known = path === "/" || path === "/products" || path === "/projects" || path === "/divisions" || path === "/contact" || !!category;
  const title = path === "/" ? "Zeolf | Materials and infrastructure" : category ? `${category} | Zeolf` : path === "/products" ? "Store | Zeolf" : path === "/projects" ? "Projects | Zeolf" : path === "/divisions" ? "What we build | Zeolf" : path === "/contact" ? "Contact | Zeolf" : "Page not found | Zeolf";
  useEffect(() => {
    if (path === "/products") {
      const wanted = new URLSearchParams(window.location.search).get("category");
      const match = categories.find((item) => item === wanted);
      if (match) {
        window.location.replace(categoryUrl(match) + window.location.hash);
        return;
      }
    }
    applyHead({ title, description: pageSeo(path)?.description ?? (category ? `Explore ${category.toLowerCase()} products from Zeolf.` : "Explore Zeolf materials and infrastructure in Rwanda and East Africa."), canonical: `${ORIGIN}${path}`, jsonLd: path === "/" ? [organisationSchema(), webPageSchema("/"), ...servicesSchema()] : [] });
    if (!known) document.querySelector('meta[name="robots"]')?.setAttribute("content", "noindex, follow");
  }, [path, title, known, category]);
  let content;
  if (path === "/") content = <Home />;
  else if (path === "/products") content = <Store />;
  else if (category) content = <CategoryPage category={category} />;
  else if (path === "/projects") content = <ProjectsPage />;
  else if (path === "/divisions") content = <DivisionsPage />;
  else if (path === "/contact") content = <ContactPage />;
  else content = <main className="min-h-[60vh] bg-[#f5f5f7] px-6 py-24 text-center"><h1 className="text-4xl font-semibold">Page not found.</h1><a href="/" className={`${pill} mt-6`}>Back to home</a></main>;
  return <div className="min-h-screen bg-white text-[#1d1d1f]"><a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:p-3">Skip to content</a><Header /><div id="main-content">{content}</div><Footer /></div>;
}

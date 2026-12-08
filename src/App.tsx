import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { brand, divisions, homepageTankFeature, productCategories, products, projects, type Product } from "./config/zeolfConfig";
import { currentPath } from "./lib/base";
import { applyHead } from "./lib/head";
import { ORIGIN, organisationSchema, pageSeo, servicesSchema, webPageSchema } from "./lib/schema";

const categories = productCategories.filter((category) => category !== "All Products");
const categorySlug = (category: string) => category.toLowerCase().replace(/ & /g, "-").replace(/\s+/g, "-");
const categoryUrl = (category: string) => `/products#category-${categorySlug(category)}`;
const navLinks = [
  { label: "Store", href: "/products" },
  ...categories.map((category) => ({ label: category, href: categoryUrl(category) })),
  { label: "Projects", href: "/projects" },
  { label: "What we build", href: "/divisions" },
  { label: "Contact", href: "/contact" },
];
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
    <p className="pt-3 text-[12px]">© {new Date().getFullYear()} {brand.legalName}. All rights reserved.</p>
  </div></footer>;
}

function ProductCard({ product, categoryAnchor }: { product: Product; categoryAnchor?: string }) {
  return <article id={product.id} className="store-card scroll-mt-20">
    {categoryAnchor && <span id={categoryAnchor} className="store-category-anchor" />}
    <a href={`/products/${product.id}`} className="store-card-link" aria-label={`View ${product.name} details`}>
      <div className="store-card-image">{product.tileImage ? <img src={product.tileImage} alt={product.imageAlt} loading="lazy" /> : <span className="store-card-placeholder" aria-hidden="true">{product.tileTitle}</span>}</div>
      <div className="store-card-copy"><p className="store-card-category">{product.category}</p><h3>{product.tileTitle}</h3><p className="store-card-description">{product.tileDescription}</p><span className="store-card-action">Explore <span aria-hidden="true">›</span></span></div>
    </a>
  </article>;
}

function Home() {
  const visibleDivisions = divisions.filter((d) => !d.hiddenFromHomepage);
  return <main>
    <section id="top" aria-label="Discover Zeolf" className="home-mosaic">
      <div className="mosaic-cell"><img src="/images/project-asphalt-hardstand.webp" alt="" fetchPriority="high" /></div>
      <div className="mosaic-cell"><img src="/images/project-lime-subgrade.webp" alt="" fetchPriority="high" /></div>
      <div className="mosaic-cell"><img src="/images/project-formation.webp" alt="" fetchPriority="high" /></div>
      <div className="mosaic-cell"><img src="/images/grader.webp" alt="" fetchPriority="high" /></div>
      <div className="mosaic-cell mosaic-bottom"><img src="/images/hero-road.webp" alt="" /></div>
      <div className="mosaic-copy">
        <h1>Roads, construction and materials.</h1>
        <p>Building infrastructure and supplying materials in Rwanda and East Africa.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3"><a href="/divisions" className={pill}>What we build</a><a href="/products" className="mosaic-link">Explore materials <span aria-hidden="true">›</span></a></div>
      </div>
      <div className="mosaic-cell mosaic-bottom"><img src="/images/hero-subgrade.webp" alt="" /></div>
    </section>
    <section id="products" className="asphalt-feature mt-3 bg-white px-6 pt-16 text-center">
      <h2 className="text-[38px] font-semibold tracking-[-0.03em] sm:text-[52px]">Asphalt for the roads ahead.</h2>
      <p className="mt-2 text-[18px] sm:text-[20px]">Hot-mix asphalt for roads and hardstands.</p>
      <a href="/products/hma-polymer" className={`${pill} mt-6`}>Explore asphalt</a>
      <img className="asphalt-cutout" src="/images/supplied/roller.webp" alt="Road roller compacting a freshly laid asphalt surface" />
    </section>
    <section aria-label="Explore our products" className="product-tiles mx-3 mt-3 grid gap-3 md:grid-cols-2">
      <article className="product-tile">
        <div className="product-tile-copy"><h2>{homepageTankFeature.title}</h2><a href="/contact" className={`${pill} mt-5`}>Contact us</a></div>
        <div className="product-tile-image"><img src={homepageTankFeature.image} alt={homepageTankFeature.imageAlt} loading="lazy" /></div>
      </article>
      {products.filter((product) => product.id !== "hma-polymer").map((product) => <article key={product.id} className="product-tile">
        <div className="product-tile-copy"><p className="product-tile-category">{product.category}</p><h2>{product.tileTitle}</h2><p className="product-tile-summary">{product.tileDescription}</p><a href={`/products/${product.id}`} className={`${pill} mt-5`}>Learn more</a></div>
        {product.tileImage && <div className="product-tile-image"><img src={product.tileImage} alt={product.imageAlt} loading="lazy" /></div>}
      </article>)}
    </section>
    <section id="projects" className="mt-3 bg-[#f5f5f7] px-6 py-20 text-center"><h2 className="text-[38px] font-semibold tracking-[-0.03em] sm:text-[48px]">Featured projects.</h2><p className="mt-2 text-[18px]">The roads behind our materials.</p>
      <div className="mx-auto mt-9 grid max-w-6xl gap-3 md:grid-cols-3">{projects.map((project) => <article key={project.id} className="overflow-hidden rounded-[28px] bg-white pb-8"><img src={project.image} alt={project.imageAlt} loading="lazy" className="h-52 w-full object-cover" /><div className="px-6 pt-6"><p className="text-[13px] text-[#6e6e73]">{project.kind}</p><h3 className="mt-2 text-[22px] font-semibold">{project.title}</h3><p className="mt-3 text-[14px] text-[#6e6e73]">{project.stats.map((stat) => `${stat.label}: ${stat.value}`).join(" · ")}</p></div></article>)}</div>
      <a href="/projects" className={`${outline} mt-8`}>Explore projects</a>
    </section>
    <section id="divisions" className="mx-3 mt-3 grid gap-3 md:grid-cols-2">{visibleDivisions.map((division) => <article id={division.id} key={division.id} className="flex min-h-[320px] flex-col items-center justify-center bg-[#f5f5f7] px-6 py-14 text-center"><h2 className="text-[30px] font-semibold tracking-[-0.02em]">{division.title}</h2><p className="mt-3 max-w-[38ch] text-[16px] leading-relaxed text-[#6e6e73]">{division.summary}</p><a href="/divisions" className={`${outline} mt-6`}>Learn more</a></article>)}</section>
  </main>;
}

function Store() {
  useEffect(() => {
    if (!window.location.hash) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, []);
  const orderedProducts = categories.flatMap((category) => products.filter((product) => product.category === category));
  return <main className="store-page"><div className="store-container">
    <header className="store-intro"><h1>Store<span>. Materials for the work ahead.</span></h1><p>Explore the materials behind the work we do.</p></header>
    <nav aria-label="Product categories" className="store-categories">{categories.map((category) => {
      const representative = products.find((product) => product.category === category);
      return <a key={category} href={categoryUrl(category)}>{representative?.tileImage && <img src={representative.tileImage} alt="" />}<span>{category}</span></a>;
    })}</nav>
    <section id="catalogue" className="store-catalogue" aria-labelledby="store-range-title">
      <h2 id="store-range-title">The range. <span>Explore all {products.length} product lines.</span></h2>
      <div className="store-grid">{orderedProducts.map((product, index) => <ProductCard key={product.id} product={product} categoryAnchor={index === 0 || orderedProducts[index - 1].category !== product.category ? `category-${categorySlug(product.category)}` : undefined} />)}</div>
    </section>
  </div></main>;
}

function ProductPage({ product }: { product: Product }) {
  return <main className="product-detail-page"><div className="product-detail-container">
    <a href={`/products#${product.id}`} className="product-back">‹ All products</a>
    <div className="product-detail-hero"><div className="product-detail-image">{product.tileImage ? <img src={product.tileImage} alt={product.imageAlt} /> : <span>{product.tileTitle}</span>}</div>
      <div className="product-detail-intro"><p className="product-detail-category">{product.category}</p><h1>{product.name}</h1><p>{product.summary}</p></div></div>
    <section className="product-specifications"><h2>Specifications.</h2>{product.specSource && <p className="product-spec-source">{product.specSource}</p>}
      <dl>{product.specs.map((spec) => <div key={spec.label}><dt>{spec.label}</dt><dd>{spec.value}</dd></div>)}</dl>
      {product.delivery.length > 0 && <div className="product-delivery"><h3>Delivery and packaging</h3><p>{product.delivery.join(" · ")}</p></div>}
    </section>
  </div></main>;
}

function ProjectsPage() {
  return <main className="min-h-screen bg-[#f5f5f7] px-5 py-20 sm:px-8"><div className="mx-auto max-w-6xl"><h1 className="text-[44px] font-semibold tracking-[-0.03em] sm:text-[56px]">Projects<span className="text-[#6e6e73]">. Built to connect.</span></h1><div className="mt-12 grid gap-5 md:grid-cols-2">{projects.map((p) => <article id={p.id} key={p.id} className="overflow-hidden rounded-[28px] bg-white"><img src={p.image} alt={p.imageAlt} loading="lazy" className="h-64 w-full object-cover" /><div className="p-8 sm:p-10"><p className="text-[13px] text-[#6e6e73]">{p.kind}</p><h2 className="mt-3 text-[28px] font-semibold tracking-[-0.025em]">{p.title}</h2><p className="mt-4 text-[15px] leading-relaxed text-[#6e6e73]">{p.summary}</p><p className="mt-6 text-[14px]">{p.stats.map((stat) => `${stat.label}: ${stat.value}`).join(" · ")}</p></div></article>)}</div></div></main>;
}

function DivisionsPage() {
  return <main className="min-h-screen bg-[#f5f5f7] px-5 py-20 sm:px-8"><div className="mx-auto max-w-6xl"><h1 className="text-[44px] font-semibold tracking-[-0.03em] sm:text-[56px]">What we build<span className="text-[#6e6e73]">. Made to last.</span></h1><div className="mt-12 grid gap-5 md:grid-cols-2">{divisions.map((d) => <article id={d.id} key={d.id} className="scroll-mt-20 rounded-[28px] bg-white p-8 sm:p-10"><h2 className="text-[28px] font-semibold tracking-[-0.025em]">{d.title}</h2><p className="mt-4 text-[15px] leading-relaxed text-[#6e6e73]">{d.summary}</p><ul className="mt-5 space-y-2 text-[14px]">{d.points.map((point) => <li key={point}>{point}</li>)}</ul><a href={d.category ? categoryUrl(d.category) : "/products"} className="mt-6 inline-block text-[14px] text-[#0066cc] hover:underline">{d.specLabel} ›</a></article>)}</div></div></main>;
}

function ContactPage() {
  return <main className="min-h-[65vh] bg-[#f5f5f7] px-6 py-24"><div className="mx-auto max-w-6xl"><h1 className="text-[44px] font-semibold tracking-[-0.03em] sm:text-[56px]">Contact<span className="text-[#6e6e73]">. Get in touch.</span></h1><div className="mt-12 max-w-xl rounded-[28px] bg-white p-8"><p className="text-[18px] font-semibold">{brand.name}</p><p className="mt-3 text-[15px] text-[#6e6e73]">{brand.address}</p><a href={`mailto:${brand.email}`} className="mt-4 block text-[15px] text-[#0066cc]">{brand.email}</a><a href={`tel:${brand.phone}`} className="mt-2 block text-[15px] text-[#0066cc]">{brand.phoneDisplay}</a></div></div></main>;
}

export default function App() {
  const path = currentPath();
  const category = categories.find((item) => `/products/${categorySlug(item)}` === path);
  const product = products.find((item) => `/products/${item.id}` === path);
  const known = !!product || path === "/" || path === "/products" || path === "/projects" || path === "/divisions" || path === "/contact" || !!category;
  const title = product ? `${product.name} | Zeolf` : path === "/" ? "Zeolf | Materials and infrastructure" : category ? `${category} | Zeolf` : path === "/products" ? "Store | Zeolf" : path === "/projects" ? "Projects | Zeolf" : path === "/divisions" ? "What we build | Zeolf" : path === "/contact" ? "Contact | Zeolf" : "Page not found | Zeolf";
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("category");
    const match = category ?? (path === "/products" ? categories.find((item) => item === wanted) : undefined);
    if (match) {
      window.location.replace(category && window.location.hash && window.location.hash !== "#catalogue" ? `/products${window.location.hash}` : categoryUrl(match));
      return;
    }
    applyHead({ title, description: product?.tileDescription ?? pageSeo(path)?.description ?? (category ? `Explore ${category.toLowerCase()} products from Zeolf.` : "Explore Zeolf materials and infrastructure in Rwanda and East Africa."), canonical: `${ORIGIN}${path}`, jsonLd: path === "/" ? [organisationSchema(), webPageSchema("/"), ...servicesSchema()] : [] });
    if (!known) document.querySelector('meta[name="robots"]')?.setAttribute("content", "noindex, follow");
  }, [path, title, known, category, product]);
  let content;
  if (path === "/") content = <Home />;
  else if (path === "/products") content = <Store />;
  else if (product) content = <ProductPage product={product} />;
  else if (category) content = <Store />;
  else if (path === "/projects") content = <ProjectsPage />;
  else if (path === "/divisions") content = <DivisionsPage />;
  else if (path === "/contact") content = <ContactPage />;
  else content = <main className="min-h-[60vh] bg-[#f5f5f7] px-6 py-24 text-center"><h1 className="text-4xl font-semibold">Page not found.</h1><a href="/" className={`${pill} mt-6`}>Back to home</a></main>;
  return <div className="min-h-screen bg-white text-[#1d1d1f]"><a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:p-3">Skip to content</a><Header /><div id="main-content">{content}</div><Footer /></div>;
}

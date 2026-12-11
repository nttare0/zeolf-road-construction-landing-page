import { useEffect, useState, type FormEvent } from "react";
import { Mail, MapPin, Menu, Phone, X } from "lucide-react";
import { brand, divisions, productCategories, products, projects, type Product } from "./config/zeolfConfig";
import { currentPath } from "./lib/base";
import { imageSrcSet } from "./lib/responsiveImages";
import { formatWhatsAppMessage } from "./lib/whatsapp";
import { applyHead } from "./lib/head";
import { ORIGIN, organisationSchema, pageSeo, servicesSchema, webPageSchema } from "./lib/schema";

const categories = productCategories.filter((category) => category !== "All Products");
const categorySlug = (category: string) => category.toLowerCase().replace(/ & /g, "-").replace(/\s+/g, "-");
const categoryUrl = (category: string) => `/products#category-${categorySlug(category)}`;
const navLinks = [
  { label: "Store", href: "/products" },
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
      <div><h2 className="mb-3 text-[12px] font-semibold text-[#1d1d1f]">Explore</h2><ul className="space-y-2">{navLinks.map((l) => <li key={l.href}><a className="text-[12px] hover:underline" href={l.href}>{l.label}</a></li>)}</ul></div>
      <div><h2 className="mb-3 text-[12px] font-semibold text-[#1d1d1f]">Zeolf</h2><ul className="space-y-2">{divisions.map((d) => <li key={d.id}><a className="text-[12px] hover:underline" href={`/divisions#${d.id}`}>{d.title}</a></li>)}</ul></div>
      <div><h2 className="mb-3 text-[12px] font-semibold text-[#1d1d1f]">Contact</h2><p className="text-[12px]">{brand.address}</p><a className="mt-2 block text-[12px] hover:underline" href={`mailto:${brand.email}`}>{brand.email}</a><a className="mt-2 block text-[12px] hover:underline" href={`tel:${brand.phone}`}>{brand.phoneDisplay}</a></div>
    </div>
    <p className="pt-3 text-[12px]">© {new Date().getFullYear()} {brand.legalName}. All rights reserved.</p>
  </div></footer>;
}

function ProductCard({ product, categoryAnchor }: { product: Product; categoryAnchor?: string }) {
  return <article id={product.id} className="store-card scroll-mt-20">
    {categoryAnchor && <span id={categoryAnchor} className="store-category-anchor" />}
    <a href={`/products/${product.id}`} className="store-card-link" aria-label={`View ${product.name} details`}>
      <div className="store-card-image">{product.tileImage ? <img src={product.tileImage} srcSet={imageSrcSet(product.tileImage)} sizes="(max-width: 420px) 100vw, (max-width: 767px) 50vw, 380px" alt={product.imageAlt} loading="lazy" decoding="async" /> : <span className="store-card-placeholder" aria-hidden="true">{product.tileTitle}</span>}</div>
      <div className="store-card-copy"><p className="store-card-category">{product.category}</p><h3>{product.tileTitle}</h3><p className="store-card-description">{product.tileDescription}</p><span className="store-card-action">Explore <span aria-hidden="true">›</span></span></div>
    </a>
  </article>;
}

function Home() {
  const visibleDivisions = divisions.filter((d) => !d.hiddenFromHomepage);
  return <main>
    <section id="top" aria-label="Discover Zeolf" className="home-mosaic">
      <div className="mosaic-cell mosaic-equipment"><img src="/images/mosaic/process-equipment-1.jpg" alt="Rendering of industrial processing equipment" fetchPriority="high" /></div>
      <div className="mosaic-cell"><img src="/images/mosaic/lime-work.webp" srcSet={imageSrcSet("/images/mosaic/lime-work.webp")} sizes="(max-width: 639px) 50vw, 25vw" alt="" /></div>
      <div className="mosaic-cell mosaic-equipment"><img src="/images/mosaic/process-equipment-2.jpg" alt="Rendering of an industrial processing setup with tanks and piping" /></div>
      <div className="mosaic-cell"><img src="/images/mosaic/entrance.webp" srcSet={imageSrcSet("/images/mosaic/entrance.webp")} sizes="(max-width: 639px) 50vw, 25vw" alt="" /></div>
      <div className="mosaic-cell mosaic-bottom"><img src="/images/mosaic/road.webp" srcSet={imageSrcSet("/images/mosaic/road.webp")} sizes="25vw" alt="" loading="lazy" /></div>
      <div className="mosaic-copy">
        <h1>Roads, construction and materials.</h1>
        <p>Building roads and supplying materials that connect communities.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3"><a href="/divisions" className={pill}>What we build</a><a href="/products" className="mosaic-link">Explore materials <span aria-hidden="true">›</span></a></div>
      </div>
      <div className="mosaic-cell mosaic-bottom"><img src="/images/mosaic/subgrade.webp" srcSet={imageSrcSet("/images/mosaic/subgrade.webp")} sizes="25vw" alt="" loading="lazy" /></div>
    </section>
    <section id="products" className="asphalt-feature mt-3 bg-white px-6 pt-16 text-center">
      <h2 className="text-[38px] font-semibold tracking-[-0.03em] sm:text-[52px]">DIPA Ver101 for the roads ahead.</h2>
      <p className="mt-2 text-[18px] sm:text-[20px]">A soil stabilisation concept in development.</p>
      <a href="/products/dipa" className={`${pill} mt-6`}>Explore DIPA Ver101</a>
      <img className="asphalt-cutout" loading="lazy" decoding="async" src="/images/supplied/dipa-labelled-tank.webp" alt="Illustrative industrial tank labelled DIPA Ver101" />
    </section>
    <section aria-label="Explore our products" className="product-tiles mx-3 mt-3 grid gap-3 md:grid-cols-2">
      {products.map((product) => <article key={product.id} className="product-tile">
        <div className="product-tile-copy"><p className="product-tile-category">{product.category}</p><h2>{product.tileTitle}</h2><p className="product-tile-summary">{product.tileDescription}</p><a href={`/products/${product.id}`} className={`${pill} mt-5`}>Learn more</a></div>
        {product.tileImage && <div className="product-tile-image"><img src={product.tileImage} srcSet={imageSrcSet(product.tileImage)} sizes="(max-width: 767px) 100vw, 50vw" alt={product.imageAlt} loading="lazy" decoding="async" /></div>}
      </article>)}
    </section>
    <section id="projects" className="mt-3 bg-[#f5f5f7] px-6 py-20 text-center"><h2 className="text-[38px] font-semibold tracking-[-0.03em] sm:text-[48px]">Featured projects.</h2><p className="mt-2 text-[18px]">The roads behind our materials.</p>
      <div className="mx-auto mt-9 grid max-w-6xl gap-3 md:grid-cols-3">{projects.map((project) => <article key={project.id} className="overflow-hidden rounded-[28px] bg-white pb-8"><img src={project.image} srcSet={imageSrcSet(project.image)} sizes="(max-width: 767px) 100vw, 380px" alt={project.imageAlt} loading="lazy" decoding="async" className="aspect-[4/3] w-full bg-[#e9e9eb] object-contain" /><div className="px-6 pt-6"><p className="text-[13px] text-[#6e6e73]">{project.kind}</p><h3 className="mt-2 text-[22px] font-semibold">{project.title}</h3><p className="mt-3 text-[14px] text-[#6e6e73]">{project.stats.map((stat) => `${stat.label}: ${stat.value}`).join(" · ")}</p></div></article>)}</div>
      <a href="/projects" className={`${outline} mt-8`}>Explore projects</a>
    </section>
    <section id="divisions" className="home-build-section">
      <div className="home-build-heading"><div><p className="section-eyebrow">OUR CAPABILITIES</p><h2>What we build<span>.</span></h2></div><a href="/divisions" className="mosaic-link">Explore all capabilities <span aria-hidden="true">›</span></a></div>
      <div className="home-build-grid">{visibleDivisions.map((division, index) => <article id={division.id} key={division.id} className="home-build-card"><span className="build-number">{String(index + 1).padStart(2, "0")}</span><div><h3>{division.title}</h3><p>{division.summary}</p><a href={`/divisions#${division.id}`}>Discover this capability <span aria-hidden="true">›</span></a></div></article>)}</div>
    </section>
  </main>;
}

function Store() {
  useEffect(() => {
    if (!window.location.hash) return;
    const hash = decodeURIComponent(window.location.hash.slice(1));
    const id = hash === "category-chemicals-fuels" ? "category-chemical-polymer" : hash;
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, []);
  const orderedProducts = categories.flatMap((category) => products.filter((product) => product.category === category));
  return <main className="store-page"><div className="store-container">
    <header className="store-intro"><h1>Store<span>. Materials for the work ahead.</span></h1><p>Explore the materials behind the work we do.</p></header>
    <nav aria-label="Product categories" className="store-categories">{categories.map((category) => {
      const representative = products.find((product) => product.category === category);
      return <a key={category} href={categoryUrl(category)}>{representative?.tileImage && <img src={representative.tileImage} srcSet={imageSrcSet(representative.tileImage)} sizes="108px" alt="" loading="lazy" decoding="async" />}<span>{category}</span></a>;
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
    <div className="product-detail-hero"><div className="product-detail-image">{product.tileImage ? <img src={product.tileImage} srcSet={imageSrcSet(product.tileImage)} sizes="(max-width: 767px) 100vw, 540px" alt={product.imageAlt} decoding="async" /> : <span>{product.tileTitle}</span>}</div>
      <div className="product-detail-intro"><p className="product-detail-category">{product.category}</p><h1>{product.name}</h1><p>{product.summary}</p><a href={`/contact?product=${encodeURIComponent(product.id)}#contact-form-heading`} className={`${pill} mt-7`}>I’m interested</a></div></div>
    <section className="product-specifications"><h2>{product.id === "dipa" ? "Product overview." : "Specifications."}</h2>{product.specSource && <p className="product-spec-source">{product.specSource}</p>}
      <dl>{product.specs.map((spec) => <div key={spec.label}><dt>{spec.label}</dt><dd>{spec.value}</dd></div>)}</dl>
      {product.delivery.length > 0 && <div className="product-delivery"><h3>Delivery and packaging</h3><p>{product.delivery.join(" · ")}</p></div>}
      {product.details && <section className="product-more-details" aria-labelledby="more-details-heading"><h2 id="more-details-heading">Explore the details.</h2><p>Open a topic to learn more.</p><div className="product-detail-accordion">{product.details.map((detail) => <details key={detail.title}><summary>{detail.title}<span aria-hidden="true" /></summary><p>{detail.text}</p></details>)}</div></section>}
    </section>
  </div></main>;
}

function ProjectsPage() {
  return <main className="work-page"><div className="work-container">
    <header className="work-intro"><p className="section-eyebrow">OUR WORK</p><h1>Projects<span>. Built to connect.</span></h1><p>A closer look at the roads and surfaces behind our work.</p></header>
    <div className="project-list">{projects.map((project, index) => <article id={project.id} key={project.id} className="project-feature">
      <div className="project-feature-image"><img src={project.image} srcSet={imageSrcSet(project.image)} sizes="(max-width: 767px) 100vw, 650px" alt={project.imageAlt} loading="lazy" decoding="async" /></div>
      <div className="project-feature-copy"><div className="project-label"><span>{project.kind}</span><span>{String(index + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span></div><h2>{project.title}</h2><p>{project.summary}</p><dl className="project-stats">{project.stats.map((stat) => <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>)}</dl></div>
    </article>)}</div>
  </div></main>;
}

function DivisionsPage() {
  return <main className="work-page"><div className="work-container">
    <header className="work-intro"><p className="section-eyebrow">OUR CAPABILITIES</p><h1>What we build<span>. Made to last.</span></h1><p>From road formation to finished surfaces, explore the work we do.</p></header>
    <div className="division-list">{divisions.map((division, index) => <article id={division.id} key={division.id} className="division-card">{division.id === "rural-feeders" && <span id="urban-highways" className="division-legacy-anchor" aria-hidden="true" />}<div className="division-card-heading"><span className="build-number">{String(index + 1).padStart(2, "0")}</span><h2>{division.title}</h2><p>{division.summary}</p></div><div className="division-card-details"><p className="section-eyebrow">CAPABILITIES</p><ul>{division.points.map((point) => <li key={point}>{point}</li>)}</ul><a href={division.category ? categoryUrl(division.category) : "/products"}>{division.specLabel} <span aria-hidden="true">›</span></a></div></article>)}</div>
  </div></main>;
}

function ContactPage() {
  const interestedProduct = products.find((product) => product.id === new URLSearchParams(window.location.search).get("product"));
  const initialMessage = interestedProduct ? `I’m interested in ${interestedProduct.name}. Please could you share more information about availability and pricing?` : "";
  useEffect(() => {
    if (window.location.hash !== "#contact-form-heading") return;
    const frame = requestAnimationFrame(() => document.getElementById("contact-form-heading")?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, []);
  const openWhatsApp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const message = String(form.get("message") ?? "").trim();
    if (!name || !email || !message) return;
    const text = formatWhatsAppMessage(name, email, message);
    window.location.assign(`https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(text)}`);
  };
  return <main className="contact-page"><div className="contact-container">
    <header className="contact-intro"><p>CONTACT ZEOLF</p><h1>Let’s get in touch<span>.</span></h1><p>Questions about our materials or projects? We’d be glad to hear from you.</p></header>
    <section className="contact-form-section" aria-labelledby="contact-form-heading">
      <div className="contact-form-intro"><h2 id="contact-form-heading">Send us a message.</h2><p>Tell us how we can help. We’ll open WhatsApp with your message ready to send.</p></div>
      <form className="contact-form" onSubmit={openWhatsApp}>
        <div className="contact-form-row"><label htmlFor="contact-name">Name<input id="contact-name" name="name" autoComplete="name" required maxLength={120} /></label><label htmlFor="contact-email">Email<input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} /></label></div>
        <label htmlFor="contact-message">Message<textarea id="contact-message" name="message" rows={5} required maxLength={2000} defaultValue={initialMessage} /></label>
        <button className={pill} type="submit">Continue to WhatsApp</button>
        <p className="contact-form-note">WhatsApp will open so you can review and send your message.</p>
      </form>
    </section>
    <div className="contact-grid">
      <section className="contact-card"><div className="contact-icon"><Mail size={22} aria-hidden="true" /></div><h2>Email us</h2><p>Send us a message about your project or materials.</p><a href={`mailto:${brand.email}`}>{brand.email} <span aria-hidden="true">↗</span></a></section>
      <section className="contact-card"><div className="contact-icon"><Phone size={22} aria-hidden="true" /></div><h2>Call us</h2><p>Get in touch with the Zeolf team by phone.</p><a href={`tel:${brand.phone}`}>{brand.phoneDisplay} <span aria-hidden="true">↗</span></a></section>
      <section className="contact-card"><div className="contact-icon"><MapPin size={22} aria-hidden="true" /></div><h2>Find us</h2><p>Our address</p><address>{brand.address}</address></section>
    </div>
  </div></main>;
}

export default function App() {
  const path = currentPath();
  const category = categories.find((item) => `/products/${categorySlug(item)}` === path);
  const product = products.find((item) => `/products/${item.id}` === path);
  const known = !!product || path === "/" || path === "/products" || path === "/projects" || path === "/divisions" || path === "/contact" || !!category;
  const title = product ? `${product.name} | Zeolf` : path === "/" ? "Zeolf | Materials and infrastructure" : category ? `${category} | Zeolf` : path === "/products" ? "Store | Zeolf" : path === "/projects" ? "Projects | Zeolf" : path === "/divisions" ? "What we build | Zeolf" : path === "/contact" ? pageSeo(path)!.title : "Page not found | Zeolf";
  useEffect(() => {
    const previousSoilProductPath = "/products/polymer-soil-stabilizers";
    if (path === previousSoilProductPath) {
      window.location.replace("/products/dipa");
      return;
    }
    const wanted = new URLSearchParams(window.location.search).get("category");
    const match = category ?? (path === "/products" ? categories.find((item) => item === wanted) : undefined);
    if (match) {
      window.location.replace(category && window.location.hash && window.location.hash !== "#catalogue" ? `/products${window.location.hash}` : categoryUrl(match));
      return;
    }
    applyHead({ title, description: product?.tileDescription ?? pageSeo(path)?.description ?? (category ? `Explore ${category.toLowerCase()} products from Zeolf.` : "Explore Zeolf materials and infrastructure."), canonical: `${ORIGIN}${path}`, image: `${ORIGIN}/og-image.png`, imageAlt: "Illustration of a paved road winding through green hills", imageWidth: 1200, imageHeight: 630, jsonLd: path === "/" ? [organisationSchema(), webPageSchema("/"), ...servicesSchema()] : [] });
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

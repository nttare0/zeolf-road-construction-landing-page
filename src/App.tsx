import { useCallback, useEffect, useRef, useState } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Divisions from "./components/Divisions";
import Products from "./components/Products";
import RoadAnatomy from "./components/RoadAnatomy";
import Projects from "./components/Projects";
import HorizontalStrip from "./components/HorizontalStrip";
import Footer from "./components/Footer";
import { QuoteDrawer, SpecDrawer } from "./components/Drawers";
import { useScrollTriggerSync, useSmoothScroll } from "./hooks/useSmoothScroll";
import { useSectionStack } from "./hooks/useSectionStack";
import { usePageTransition } from "./hooks/usePageTransition";
import type { Product } from "./config/zeolfConfig";
import ProductsPage from "./pages/ProductsPage";
import NotFoundPage from "./pages/NotFoundPage";
import { currentPath, goto } from "./lib/base";
import { applyHead } from "./lib/head";
import { ORIGIN, pageSeo, webPageSchema, organisationSchema, servicesSchema } from "./lib/schema";

export default function App() {
  useSmoothScroll();
  useScrollTriggerSync();
  // The blinds between pages: they have to be wired on every route, including
  // the ones that return before the homepage renders below.
  usePageTransition();

  // Every section of the homepage slides over the one before it. The hook does
  // nothing on a phone or for a reader who asked for less motion.
  const mainRef = useRef<HTMLElement>(null);
  useSectionStack(mainRef);

  const [specProduct, setSpecProduct] = useState<Product | null>(null);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteProduct, setQuoteProduct] = useState<Product | null>(null);

  // Returning from /products with the quote form requested: open it once the
  // homepage has mounted. sessionStorage rather than a query string so the URL
  // a customer shares stays clean.
  useEffect(() => {
    if (sessionStorage.getItem("zeolf:open-quote") === "1") {
      sessionStorage.removeItem("zeolf:open-quote");
      setQuoteOpen(true);
    }
  }, []);

  // The shell's static tags already describe this page. Re-applying them here
  // means a visitor who arrives from /products (where the head was rewritten)
  // gets the homepage's title, canonical and cards back.
  useEffect(() => {
    // Hooks run before the /products early return below, and a parent effect
    // runs after its child's — so without this guard the homepage tags would
    // land on top of the product page's a moment after they were written.
    if (currentPath() !== "/") return;
    const page = pageSeo("/");
    applyHead({
      title: page?.title ?? document.title,
      description: page?.description ?? "",
      canonical: `${ORIGIN}/`,
      image: `${ORIGIN}/images/hero-road.jpg`,
      // No FAQPage block here: the answers are published on /products, and
      // FAQ markup must describe text the page actually shows.
      // One script per block: a JSON-LD script must contain a single object, so
      // the three Service blocks are spread in rather than nested in an array.
      jsonLd: [organisationSchema(), webPageSchema("/"), ...servicesSchema()],
    });
  }, []);

  const openQuote = useCallback(() => {
    setQuoteProduct(null);
    setQuoteOpen(true);
  }, []);

  const orderProduct = useCallback((product: Product) => {
    setSpecProduct(null);
    setQuoteProduct(product);
    setQuoteOpen(true);
  }, []);

  const addToQuote = useCallback((product: Product) => {
    orderProduct(product);
  }, [orderProduct]);

  // A dead end gets no canonical and asks not to be indexed: two URLs must never
  // both claim to be the page.
  useEffect(() => {
    const path = currentPath();
    if (path === "/" || path === "/products") return;
    applyHead({
      title: "Page not found | Zeolf",
      description: "That page is not on the Zeolf site. The catalogue, the divisions and the contact details are one click away.",
      canonical: `${ORIGIN}${path}`,
      image: `${ORIGIN}/images/hero-road.jpg`,
      jsonLd: [],
    });
    const robots = document.head.querySelector('meta[name="robots"]');
    if (robots) {
      robots.setAttribute("content", "noindex, follow");
    } else {
      const el = document.createElement("meta");
      el.setAttribute("name", "robots");
      el.setAttribute("content", "noindex, follow");
      el.setAttribute("data-seo", "robots");
      document.head.appendChild(el);
    }
  }, []);

  // /products is a page, not a scroll target: its own document, its own title,
  // its own scroll position. Choosing a page before the hooks above would skip
  // them and change their order between renders, so the early return sits after
  // every hook and only when this is not the homepage.
  if (currentPath() === "/products") {
    return (
      <ProductsPage
        onQuote={() => {
          goto("/");
          // The drawer belongs to the homepage, which no longer exists in this
          // document. Send the reader there with the intent recorded, and let
          // the homepage open the form on arrival.
          sessionStorage.setItem("zeolf:open-quote", "1");
        }}
      />
    );
  }


  // Any other path is a dead end. On Vercel this document is what `404.html`
  // contains, so the status is a real 404; served from a dev server or from the
  // preview iframe it is the same component with a 200, which is the best a
  // browser-only host can do. Every hook above this point runs on every path —
  // the early returns must stay below all of them.
  if (currentPath() !== "/") {
    return (
      <NotFoundPage
        onQuote={() => {
          goto("/");
          sessionStorage.setItem("zeolf:open-quote", "1");
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#fbfbfd] text-[#1d1d1f]">
      <a
        href="#products"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-full focus:bg-[#0071e3] focus:px-5 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>
      <Navbar onQuote={openQuote} />
      {/*
        Order is the argument. A supplier's page leads with what it sells:
        the range, then the materials behind it, then the work that proves
        both, then the divisions that consume them. The old order opened with
        the divisions, which introduced the company as a contractor and left
        the catalogue as an aside three sections down.

        Hero → on-this-page → Products → Materials quality (anatomy) → Projects
        → Divisions

        /site.txt keeps its own order and is unaffected: it lists divisions
        before products because a text file has no hierarchy to lead with.
      */}
      <main ref={mainRef}>
        <Hero />
        {/* No second nav bar here. The in-page chapter list that sat below the
            hero repeated the header's four links verbatim, one screen apart, so
            the page opened with two identical menus. The header is fixed and
            carries the same links plus the quote action; the chapter list is
            the one that went. */}
        <Products onViewSpecs={setSpecProduct} onOrder={orderProduct} />
        {/* The third and fourth sections are one strip: laid side by side, a
            window wide each, and slid across the window as the page is scrolled.
            The fourth arrives from the right as the third leaves at the left, so
            the screen is never empty between them. On a phone, and for a reader
            who asked for less motion, the strip is not there at all and these
            are two ordinary stacked sections. */}
        <HorizontalStrip>
          <RoadAnatomy />
          <Projects onQuote={openQuote} />
        </HorizontalStrip>
        <Divisions />
      </main>
      <Footer />
      <SpecDrawer product={specProduct} onClose={() => setSpecProduct(null)} onAddToQuote={addToQuote} />
      <QuoteDrawer open={quoteOpen} preselected={quoteProduct} onClose={() => setQuoteOpen(false)} />
    </div>
  );
}

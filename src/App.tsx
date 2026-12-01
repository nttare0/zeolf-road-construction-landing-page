import { useCallback, useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Divisions from "./components/Divisions";
import Products from "./components/Products";
import RoadAnatomy from "./components/RoadAnatomy";
import Projects from "./components/Projects";
import Footer from "./components/Footer";
import { QuoteDrawer, SpecDrawer } from "./components/Drawers";
import { useScrollTriggerSync, useSmoothScroll } from "./hooks/useSmoothScroll";
import type { Product } from "./config/zeolfConfig";
import ProductsPage from "./pages/ProductsPage";
import { currentPath, goto } from "./lib/base";
import { applyHead } from "./lib/head";
import { ORIGIN, pageSeo, webPageSchema, organisationSchema } from "./lib/schema";

export default function App() {
  useSmoothScroll();
  useScrollTriggerSync();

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
      image: `${ORIGIN}/images/interchange-aerial.jpg`,
      // No FAQPage block here: the answers are published on /products, and
      // FAQ markup must describe text the page actually shows.
      jsonLd: [organisationSchema(), webPageSchema("/")],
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

  return (
    <div className="min-h-screen bg-[#fbfbfd] text-[#1d1d1f]">
      <a
        href="#products"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-full focus:bg-[#0071e3] focus:px-5 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>
      <Navbar onQuote={openQuote} />
      <main>
        <Hero />
        <Divisions />
        <Products onViewSpecs={setSpecProduct} onOrder={orderProduct} />
        <RoadAnatomy />
        <Projects onQuote={openQuote} />
      </main>
      <Footer onQuote={openQuote} />
      <SpecDrawer product={specProduct} onClose={() => setSpecProduct(null)} onAddToQuote={addToQuote} />
      <QuoteDrawer open={quoteOpen} preselected={quoteProduct} onClose={() => setQuoteOpen(false)} />
    </div>
  );
}

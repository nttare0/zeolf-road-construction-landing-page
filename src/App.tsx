import { useCallback, useState } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import EngineeringNarrative from "./components/EngineeringNarrative";
import Divisions from "./components/Divisions";
import Products from "./components/Products";
import RoadAnatomy from "./components/RoadAnatomy";
import Projects from "./components/Projects";
import Footer from "./components/Footer";
import { QuoteDrawer, SpecDrawer } from "./components/Drawers";
import { useSmoothScroll } from "./hooks/useSmoothScroll";
import type { Product } from "./config/zeolfConfig";

export default function App() {
  useSmoothScroll();

  const [specProduct, setSpecProduct] = useState<Product | null>(null);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteProduct, setQuoteProduct] = useState<Product | null>(null);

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

  return (
    <div className="min-h-screen bg-[#fbfbfd] text-[#1d1d1f]">
      <a
        href="#products"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[#0071e3] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>
      <Navbar onQuote={openQuote} />
      <main>
        <Hero />
        <EngineeringNarrative />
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

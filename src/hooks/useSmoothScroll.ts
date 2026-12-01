import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/**
 * Lenis smooth scroll, driven by GSAP's single ticker.
 *
 * Deliberately close to the library defaults — every deviation I tried was a
 * regression: disabling autoResize and refreshing ScrollTrigger from a
 * ResizeObserver tore down and rebuilt pin spacers mid-scroll, which is what
 * "feels stuck" actually was. Lenis's own resize handling plus one refresh on
 * load is the stable configuration.
 *
 * Reduced-motion users get native scroll: no Lenis, no smoothing, no scrub.
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ autoRaf: false });
    lenis.on("scroll", ScrollTrigger.update);

    const update = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    // Anchor links scroll through Lenis with the fixed-header offset.
    // Pinned sections need a smaller offset so the pinned frame stays put.
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const el = document.querySelector(id);
      if (!el) return;
      event.preventDefault();
      const pinned: Record<string, number> = { "#anatomy": -8 };
      lenis.scrollTo(el as HTMLElement, { offset: pinned[id] ?? -56, duration: 1.1 });
    };
    document.addEventListener("click", onClick);

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);

    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("load", onLoad);
      gsap.ticker.remove(update);
      lenis.destroy();
    };
  }, []);
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * ScrollTrigger only updates on its own when something ticks it. With Lenis
 * absent (reduced motion) nothing did, so scrubbed triggers sat frozen and the
 * horizontal sections looked like static pages. This keeps them live on native
 * scroll too.
 */
export function useNativeScrollTriggerSync() {
  useEffect(() => {
    if (!prefersReducedMotion()) return;
    const update = () => ScrollTrigger.update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
}

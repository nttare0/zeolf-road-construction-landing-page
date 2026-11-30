import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/**
 * Lenis smooth scroll, driven by GSAP's ticker (single frame driver).
 * Follows the lenis skill: autoRaf false, lenis.raf(time * 1000),
 * ScrollTrigger.update on scroll, lagSmoothing(0).
 * Reduced-motion users keep native scroll — no smoothing, no scrub.
 */
export function useSmoothScroll() {
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const lenis = new Lenis({ autoRaf: false, lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);

    const update = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    // Anchor links: smooth-scroll via Lenis, honouring the fixed header offset.
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const el = document.querySelector(id);
      if (!el) return;
      event.preventDefault();

      // Sections pinned by ScrollTrigger (Anatomy, Projects) sit inside a pin-spacer.
      // Scrolling to the section itself is fine, but the offset must clear the 48px
      // fixed nav without pushing the pinned frame off-screen.
      const pinned: Record<string, number> = { "#anatomy": -8, "#projects": -8 };
      const offset = pinned[id] ?? -56;

      lenis.scrollTo(el as HTMLElement, { offset, duration: 1.2 });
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

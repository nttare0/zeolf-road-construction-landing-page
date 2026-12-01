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
 * Keeps ScrollTrigger fed when Lenis is not running.
 *
 * `useSmoothScroll` skips Lenis for reduced-motion users, and Lenis was the
 * only thing calling `ScrollTrigger.update()`. Every scrubbed or pinned trigger
 * on the page sat frozen for those users — the section looked static, which is
 * almost always what "the animation doesn't work" means.
 */
export function useScrollTriggerSync() {
  useEffect(() => {
    const update = () => ScrollTrigger.update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const raf = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
}

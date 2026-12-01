import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/**
 * How far a section is parked below the top of the viewport when a nav link
 * jumps to it. The header is 48px at every width and it overlays the page, so
 * this is the header plus a little breathing room.
 *
 * The anatomy section was parked 48px tighter than the others by its own
 * override, left over from a pinned layout that no longer exists, and nothing
 * on the page is pinned any more. Two sections with different offsets 4000px
 * apart is the kind of inconsistency you feel while scrolling without being
 * able to name. One number for all of them.
 */
const ANCHOR_OFFSET = 64;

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
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const el = document.querySelector(id);
      if (!el) return;
      event.preventDefault();
      lenis.scrollTo(el as HTMLElement, { offset: -ANCHOR_OFFSET, duration: 1.1 });
    };
    document.addEventListener("click", onClick);

    // Landing on /#products, /#projects or a link someone shared with the hash
    // already on it: the browser's own jump happens before Lenis takes over, so
    // intercepting every anchor click left the page sitting at the top with the
    // target section never revealed. Do that first jump ourselves.
    if (window.location.hash.length > 1) {
      const el = document.querySelector(window.location.hash);
      if (el) requestAnimationFrame(() => lenis.scrollTo(el as HTMLElement, { offset: -ANCHOR_OFFSET, immediate: true }));
    }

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

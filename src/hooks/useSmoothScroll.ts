import { useEffect } from "react";
import Lenis from "lenis";
import { loadEffects, type GsapApi } from "../lib/effects";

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

    // Lenis is a few kilobytes and is what the wheel feels like on this site, so
    // it starts now. GSAP and its ScrollTrigger are fetched after the first
    // paint (src/lib/effects.ts), so until they arrive Lenis is driven by a
    // plain rAF loop of our own; when the ticker turns up it takes over and this
    // loop stops. Letting the reader scroll natively for 300ms instead was the
    // alternative, and it makes the page feel broken rather than slow.
    const lenis = new Lenis({ autoRaf: false });
    let ticker: ((time: number) => void) | null = null;
    let gsapApi: GsapApi | null = null;
    let raf = 0;
    let cancelled = false;
    let refresh = () => {};

    const update = (time: number) => {
      lenis.raf(time * 1000);
    };
    const tick = (time: number) => {
      lenis.raf(time);
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);

    void loadEffects().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      window.cancelAnimationFrame(raf);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(update);
      gsap.ticker.lagSmoothing(0);
      ticker = update;
      gsapApi = gsap;
      refresh = () => ScrollTrigger.refresh();
      // The triggers built by everything else on the page were measured against
      // a document that Lenis is now driving.
      ScrollTrigger.refresh();
    });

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
      if (el) requestAnimationFrame(() => {
        // The jump runs against the document as it is at mount. Below the fold
        // the photographs load lazily and every one of them that arrives above
        // the target pushes it further down, so a single jump stops short: on
        // /#contact it landed 1114px past the fold while the page still had
        // 274px of scroll left to give. Re-jump on a short tick until the
        // document height stops changing, then stop. Sixteen ticks at 150ms
        // covers the whole lazy-load window without leaving a timer running
        // for the life of the page.
        let ticks = 0;
        let lastHeight = 0;
        const settle = () => {
          const height = document.documentElement.scrollHeight;
          lenis.scrollTo(el as HTMLElement, { offset: -ANCHOR_OFFSET, immediate: true });
          // Two consecutive ticks at the same height means nothing new has
          // pushed the target down since the last jump.
          const stable = height === lastHeight && ticks > 2;
          lastHeight = height;
          if (stable || ticks++ > 16) return;
          window.setTimeout(settle, 150);
        };
        settle();
      });
    }

    const onLoad = () => refresh();
    window.addEventListener("load", onLoad);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      document.removeEventListener("click", onClick);
      window.removeEventListener("load", onLoad);
      if (ticker && gsapApi) gsapApi.ticker.remove(ticker);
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
    let cancelled = false;
    let stop: (() => void) | null = null;

    void loadEffects().then(({ ScrollTrigger }) => {
      if (cancelled) return;
      const update = () => ScrollTrigger.update();
      window.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
      const raf = requestAnimationFrame(update);
      stop = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("scroll", update);
        window.removeEventListener("resize", update);
      };
    });

    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);
}

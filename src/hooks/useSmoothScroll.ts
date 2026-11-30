import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/**
 * Lenis smooth scroll, driven by GSAP's single ticker.
 *
 * - `autoRaf: false` — GSAP's ticker is the only frame driver (no double RAF).
 * - `autoResize: false` + a ResizeObserver on <body> — ScrollTrigger.refresh()
 *   is only triggered by real layout changes (images landing, pinned sections
 *   mounting), not every frame.
 * - Normalized wheel input with frame-rate-independent damping so a trackpad
 *   flick and a mouse wheel feel equally weighted, and slow scrolling isn't
 *   swallowed by the easing curve.
 * - Anchor links scroll through Lenis with a pin-aware offset.
 * - Reduced-motion users keep native scroll — no smoothing, no scrub.
 */
export function useSmoothScroll() {
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      autoRaf: false,
      autoResize: false,
      // Slightly longer glide than the 0.1 default: a flick still travels,
      // but small deliberate scrolls land predictably instead of stalling.
      lerp: 0.12,
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
      syncTouch: false,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const update = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    // Layout-shift refreshes: images decode, pinned sections mount, fonts swap.
    let refreshFrame = 0;
    const scheduleRefresh = () => {
      cancelAnimationFrame(refreshFrame);
      refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    const resizeObserver = new ResizeObserver(scheduleRefresh);
    resizeObserver.observe(document.body);

    // Anchor links: scroll via Lenis, honouring the fixed header offset.
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const el = document.querySelector(id);
      if (!el) return;
      event.preventDefault();

      // Pinned sections sit inside a pin-spacer; a large negative offset would
      // push the pinned frame off-screen, so they take a smaller one.
      const pinned: Record<string, number> = { "#anatomy": -8, "#projects": -8 };
      lenis.scrollTo(el as HTMLElement, { offset: pinned[id] ?? -56, duration: 1.2 });
    };
    document.addEventListener("click", onClick);

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    if (document.fonts?.ready) document.fonts.ready.then(onLoad).catch(() => {});

    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("load", onLoad);
      resizeObserver.disconnect();
      cancelAnimationFrame(refreshFrame);
      gsap.ticker.remove(update);
      lenis.destroy();
    };
  }, []);
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

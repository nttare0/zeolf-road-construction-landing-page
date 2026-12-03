import { useEffect } from "react";
import { loadEffects, type GsapApi } from "../lib/effects";

export type RevealGroup = {
  /** Elements that already exist in the markup. Nothing is added to wrap them. */
  selector: string;
  /** Vertical distance travelled, in px. Small: this is a settle, not an entrance. */
  y?: number;
  /** Delay between siblings. Kept short so a group reads as one gesture. */
  stagger?: number;
  /** Cap on the stagger, so twelve cards don't queue for a second. */
  maxStagger?: number;
  /**
   * Re-run when the elements change. Products re-mounts its cards whenever the
   * filter changes, so without this those new cards would stay at `opacity: 0`
   * forever — they never existed when the triggers were built.
   */
  watch?: unknown;
};

/**
 * One scroll entrance for the whole page, applied to elements that already
 * exist. Nothing is restructured, moved or restyled — each element is picked by
 * selector, set to `opacity: 0` at the moment its trigger is built, and animated
 * back to the values the markup already has.
 *
 * GSAP supplies start values, never end values. So the finished state is the
 * document's own state, and no-JS, a blocked script, or a selector that misses
 * all leave a complete page rather than a half-drawn one.
 *
 * Opacity and transform only. Both composite; neither triggers layout, so this
 * cannot shift the page or cause a reflow mid-scroll.
 */
export function useScrollReveal(groups: RevealGroup[], watch?: unknown) {
  useEffect(() => {
    let cancelled = false;
    let mm: ReturnType<GsapApi["matchMedia"]> | null = null;

    // The libraries are fetched after the first paint (src/lib/effects.ts), so
    // nothing is hidden from anybody until they are here.
    void loadEffects().then(({ gsap }) => {
      if (cancelled) return;

      // Media-query guarded: one rule, no JS needed, readers who ask for less
      // motion simply never have anything hidden from them.
      mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        for (const { selector, y = 16, stagger = 0.05, maxStagger = 0.2 } of groups) {
          const els = gsap.utils.toArray<HTMLElement>(selector);
          if (!els.length) continue;

          // Anything already inside the viewport at build time is set to its
          // finished state instead of being animated in. Opening the page on
          // /#products or /#projects used to scroll nowhere and leave the
          // section's own heading and cards at opacity 0, because a `top 94%`
          // trigger that starts above the fold never fires.
          const inViewAtLoad = (el: HTMLElement) => {
            const r = el.getBoundingClientRect();
            // Bottom of the first viewport, in document coordinates: the area a
            // reader has already seen by the time this runs, whether the browser
            // restored a scroll position or not.
            const fold = window.scrollY + window.innerHeight;
            const top = r.top + window.scrollY;
            return top < fold && r.bottom + window.scrollY > window.scrollY;
          };

          els.forEach((el, i) => {
            if (inViewAtLoad(el)) {
              gsap.set(el, { opacity: 1, y: 0, clearProps: "transform" });
              return;
            }
            gsap.fromTo(
              el,
              { opacity: 0, y },
              {
                opacity: 1,
                y: 0,
                duration: 0.7,
                ease: "power2.out",
                delay: Math.min(i * stagger, maxStagger),
                scrollTrigger: {
                  trigger: el,
                  start: "top 94%",
                  once: true,
                },
              },
            );
          });
        }
      });
    });

    return () => {
      cancelled = true;
      mm?.revert();
    };
  }, [groups, watch]);
}

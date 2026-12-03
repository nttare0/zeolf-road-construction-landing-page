import { useEffect, type RefObject } from "react";

/**
 * Sections that slide over one another as the page scrolls.
 *
 * The reference is OH Architecture's services list: each row parks and the next
 * one covers it from below, rather than the page simply sliding away.
 *
 * Implemented with `position: sticky` and a negative `top`, which is the whole
 * trick. A section of 1,800px on a 900px screen gets `top: -900px`: it scrolls
 * normally until its *bottom* reaches the foot of the viewport, then parks with
 * its last screen still showing while the next section rises over it. Because
 * sticky keeps the element in flow, the page does not get longer, nothing is
 * pushed around, and no spacer has to be filled — which is what a
 * ScrollTrigger pin would have done, at the cost of a gap or a jump.
 *
 * The alternative — pinning each section with GSAP — was rejected after working
 * out where it lands: `pinSpacing` puts a viewport of empty space between the
 * two sections, and without it the sections below jump by a full screen the
 * moment the pin engages.
 *
 * Three rules:
 *
 *   - Desktop only. On a phone the product cards are already a stack of their
 *     own and the sections are short; stacking them too fights the existing
 *     behaviour and the URL bar resize.
 *   - Nothing at all under `prefers-reduced-motion`. Without it the page is a
 *     normal document, which is the correct fallback, not a degraded one.
 *   - `top` is measured from the sections themselves, so a taller section parks
 *     later than a shorter one and every section keeps its whole length.
 */
const WIDE = "(min-width: 1024px)";
const CALM = "(prefers-reduced-motion: reduce)";

export function useSectionStack(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const panels = Array.from(
      root.querySelectorAll<HTMLElement>(":scope > section, :scope > .h-strip > .h-strip__track > section"),
    );
    if (panels.length < 2) return;

    const wide = window.matchMedia(WIDE);
    const calm = window.matchMedia(CALM);
    let frame = 0;

    const apply = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const on = wide.matches && !calm.matches;
        panels.forEach((panel, index) => {
          if (!on) {
            delete panel.dataset.stacked;
            panel.style.removeProperty("--stack-top");
            panel.style.removeProperty("z-index");
            return;
          }
          // The two that cross the window pin themselves — their panel is
          // sticky inside a section that is a screen plus the travel — so making
          // the section sticky as well would pin it twice.
          // The two on the strip are pinned by the strip; making them sticky as
          // well would pin them twice. They keep the z-index, which is what
          // keeps the strip the right way round against its neighbours.
          if (!panel.closest(".h-strip")) {
            panel.dataset.stacked = "true";
            // Negative top: park with the last screen of the section at the
            // foot of the viewport. The CSS gives every stacked section at
            // least one screen of height, so this is 0 for all but the tallest.
            const parked = Math.min(0, Math.round(window.innerHeight - panel.offsetHeight));
            panel.style.setProperty("--stack-top", `${parked}px`);
          }
          // A covered section is a sheet under another sheet. Later in the
          // document means on top, so the incoming section always wins.
          panel.style.zIndex = String(index + 1);
        });
      });
    };

    apply();
    window.addEventListener("resize", apply);
    wide.addEventListener("change", apply);
    calm.addEventListener("change", apply);

    // Section heights move when the photographs and the variable font land.
    const observer = new ResizeObserver(apply);
    panels.forEach((panel) => observer.observe(panel));
    document.fonts?.ready.then(apply).catch(() => {});

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", apply);
      wide.removeEventListener("change", apply);
      calm.removeEventListener("change", apply);
      panels.forEach((panel) => {
        delete panel.dataset.stacked;
        panel.style.removeProperty("--stack-top");
        panel.style.removeProperty("z-index");
      });
    };
  }, [rootRef]);
}

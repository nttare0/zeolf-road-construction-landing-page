import { useEffect, type RefObject } from "react";
import { loadEffects, type Effects } from "../lib/effects";

/**
 * The third and fourth sections: the fourth slides over the third, sideways.
 *
 * The same sheet-over-sheet the rest of the homepage uses, turned 90 degrees.
 * The third section holds the window and does not move at all; the fourth is
 * laid on the track one window to its right and scrolling carries it left until
 * it lies exactly on top of the third. Nothing is ever empty between them,
 * because the sheet underneath is a whole section at every point of the travel.
 *
 * Why only the incoming section moves, and not the track: a track that travels
 * takes both sections with it, so the third leaves at the left as the fourth
 * arrives at the right — a conveyor, not a sheet over a sheet, and the reader
 * is watching two panels change place rather than one covering the other. The
 * fourth's own layout slot is one window to the right of the first, so
 * `-travel` is precisely the offset that brings it to rest over the third;
 * translating it alone pins the third for free and needs no pinning code.
 *
 * Nothing inside either section is touched. The sections are the panels; the
 * strip is only what carries them.
 *
 * Below 1024px and under `prefers-reduced-motion` the region is `display:
 * contents` — it stops existing as a box, the track stops sticking, and the two
 * sections are the ordinary stacked sections they were before.
 */
export function useHorizontalStrip(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const strip = ref.current;
    if (!strip) return;
    const track = strip.querySelector<HTMLElement>(".h-strip__track");
    if (!track) return;

    const slides = Array.from(track.querySelectorAll<HTMLElement>(":scope > section"));
    const first = slides[0];
    const incoming = slides.length > 1 ? slides[slides.length - 1] : undefined;
    if (!first || !incoming) return;

    const wide = window.matchMedia("(min-width: 1024px)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop: VoidFunction | null = null;
    // Motion arrives after the first paint (src/lib/effects.ts). Until it does,
    // `build` clears and does nothing, so the two sections stay the ordinary
    // stacked sections they are on a narrow window.
    let cancelled = false;
    let libs: Effects | null = null;

    const clear = () => {
      stop?.();
      stop = null;
      strip.style.removeProperty("height");
      slides.forEach((slide) => {
        slide.style.removeProperty("transform");
        delete slide.dataset.slideOver;
      });
      first.style.removeProperty("scroll-margin-top");
      incoming.style.removeProperty("scroll-margin-top");
    };

    const build = () => {
      clear();
      if (!libs || !wide.matches || calm.matches) return;

      // The distance the incoming section has to cross: it starts one window to
      // the right of the first and ends on top of it, which is exactly the
      // track's overflow past the strip's own width.
      const travel = Math.round(track.scrollWidth - strip.clientWidth);
      if (travel < 32) return;

      // A window of travel, then the distance the sheet has to cover.
      strip.style.height = `${Math.round(window.innerHeight + travel)}px`;

      // A jump from the nav should land on the section it names rather than on
      // whichever one happens to be at the start of the strip. The 128 is the
      // header plus the anchor offset the smooth scroll adds on top of it. The
      // fourth's box stays in its layout slot on the right, so its own anchor
      // is pushed back by the travel to land where it is actually visible.
      first.style.setProperty("scroll-margin-top", "-128px");
      incoming.style.setProperty("scroll-margin-top", `${-(128 + travel)}px`);

      // Marks the sheet that casts the shadow: the CSS only wants it on the one
      // that is moving, and only while the strip is running.
      incoming.dataset.slideOver = "true";

      // Linear, one pixel of panel per pixel of scroll — the same relationship
      // the rest of the page has with the wheel. A spring here would either lag
      // behind the finger or overshoot, which is how a panel ends up parked
      // over its neighbour instead of exactly on it.
      const controls = libs.animate(incoming, { x: [0, -travel] }, { ease: "linear", duration: 1 });
      stop = libs.scroll(controls, { target: strip, offset: ["start start", "end end"] });

      // The strip just changed the length of the page, and the sections on it
      // are pinned panels now: every trigger below this point is measuring a
      // document that no longer exists. The scan line and the reveals are all
      // ScrollTrigger, so this is what keeps them honest.
      libs.ScrollTrigger.refresh();
    };

    build();

    void loadEffects().then((loaded) => {
      if (cancelled) return;
      libs = loaded;
      build();
    });

    const onResize = () => build();
    window.addEventListener("resize", onResize);
    wide.addEventListener("change", build);
    calm.addEventListener("change", build);
    document.fonts?.ready.then(build).catch(() => {});

    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
      wide.removeEventListener("change", build);
      calm.removeEventListener("change", build);
      clear();
    };
  }, [ref]);
}

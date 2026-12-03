import { useEffect, type RefObject } from "react";
import { animate, scroll } from "motion";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * The third and fourth sections as one strip, slid sideways.
 *
 * The same shape as the pattern it is built from: a tall region, a track inside
 * it that sticks to the top of the window, and the sections laid across that
 * track one window wide each. Scrolling the region moves the track from the
 * first section to the last, so the fourth arrives from the right exactly as the
 * third leaves at the left. Nothing is ever empty, because the pieces on the
 * track are the whole window — the band the reader sees is always a section.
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
    const first = strip.querySelector<HTMLElement>("section");
    const last = strip.querySelectorAll<HTMLElement>("section");
    const final = last[last.length - 1] ?? null;
    if (!track) return;

    const wide = window.matchMedia("(min-width: 1024px)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop: VoidFunction | null = null;

    const clear = () => {
      stop?.();
      stop = null;
      strip.style.removeProperty("height");
      track.style.removeProperty("transform");
      first?.style.removeProperty("scroll-margin-top");
      final?.style.removeProperty("scroll-margin-top");
    };

    const build = () => {
      clear();
      if (!wide.matches || calm.matches) return;

      // One section's worth of travel: the track is as wide as the sections on
      // it, and one window of it is already on screen.
      const travel = Math.round(track.scrollWidth - strip.clientWidth);
      if (travel < 32) return;

      // A window of track, then the distance it has to cover.
      strip.style.height = `${Math.round(window.innerHeight + travel)}px`;

      // A jump from the nav should land on the section it names rather than on
      // whichever one happens to be at the start of the strip. The 128 is the
      // header plus the anchor offset the smooth scroll adds on top of it.
      first?.style.setProperty("scroll-margin-top", "-128px");
      final?.style.setProperty("scroll-margin-top", `${-(128 + travel)}px`);

      // Linear, one pixel of track per pixel of scroll — the same relationship
      // the rest of the page has with the wheel. A spring here would either lag
      // behind the finger or overshoot past the last section, which opens the
      // empty edge this is built to close.
      const controls = animate(track, { x: [0, -travel] }, { ease: "linear", duration: 1 });
      stop = scroll(controls, { target: strip, offset: ["start start", "end end"] });

      // The strip just changed the length of the page, and the sections on it
      // are pinned panels now: every trigger below this point is measuring a
      // document that no longer exists. The scan line and the reveals are all
      // ScrollTrigger, so this is what keeps them honest.
      ScrollTrigger.refresh();
    };

    build();

    const onResize = () => build();
    window.addEventListener("resize", onResize);
    wide.addEventListener("change", build);
    calm.addEventListener("change", build);
    document.fonts?.ready.then(build).catch(() => {});

    return () => {
      window.removeEventListener("resize", onResize);
      wide.removeEventListener("change", build);
      calm.removeEventListener("change", build);
      clear();
    };
  }, [ref]);
}

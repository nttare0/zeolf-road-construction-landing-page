import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Turns a section into one that travels sideways as the page is scrolled.
 *
 * The section is a spacer of `100vh + travel`; its `.h-panel` is sticky for the
 * length of that spacer, and the `.h-track` inside it is what moves. The scroll
 * distance and the distance travelled are the same number, so the track moves
 * exactly with the wheel: a pixel down is a pixel left, and nothing is pinned by
 * ScrollTrigger — the sticky panel does the pinning, which is why there is no
 * pin-spacer, no jump at either end, and no change to the page's total scroll.
 *
 * Travel is measured from the track, so the effect adapts to the content instead
 * of being a fixed number of pixels: a narrower window travels further, and a
 * window wider than the track does not move at all.
 *
 * Below 1024px and under `prefers-reduced-motion` this does nothing: the CSS
 * puts the panel back in flow and the track back in a column, and the section is
 * exactly what it was before.
 */
export function useHorizontalSection(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const panel = section.querySelector<HTMLElement>(".h-panel");
    const track = section.querySelector<HTMLElement>(".h-track");
    if (!panel || !track) return;

    const wide = window.matchMedia("(min-width: 1024px)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let trigger: ScrollTrigger | null = null;
    let frame = 0;
    let lastWidth = 0;

    const clear = () => {
      trigger?.kill();
      trigger = null;
      section.style.removeProperty("height");
      gsap.set(track, { clearProps: "transform" });
    };

    const build = () => {
      clear();
      if (!wide.matches || calm.matches) return;

      // The panel is a screen tall, so the track has to fit inside it; only the
      // overflow becomes travel. Measured box to box — the gutters are on the
      // track's padding, and they are part of what has to come into view.
      const travel = Math.max(0, Math.round(track.offsetWidth - panel.clientWidth));
      if (travel < 24) return;

      section.style.height = `${Math.round(window.innerHeight + travel)}px`;

      trigger = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${travel}`,
        // Straight off the scroll position, no tween: Lenis is already smoothing
        // the scroll, and a second easing layer would lag behind the finger.
        onUpdate: (self) => gsap.set(track, { x: -travel * self.progress }),
        onRefresh: (self) => gsap.set(track, { x: -travel * self.progress }),
        invalidateOnRefresh: true,
      });

      // The section just changed height, so every trigger below it moved too.
      ScrollTrigger.refresh();
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(build);
    };

    schedule();
    const onResize = () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      schedule();
    };
    window.addEventListener("resize", onResize);
    wide.addEventListener("change", schedule);
    calm.addEventListener("change", schedule);
    document.fonts?.ready.then(schedule).catch(() => {});

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      wide.removeEventListener("change", schedule);
      calm.removeEventListener("change", schedule);
      clear();
    };
  }, [ref]);
}

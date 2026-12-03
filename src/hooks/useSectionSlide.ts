import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * The whole section crosses the window, right to left, as the page is scrolled.
 *
 * Nothing inside the section is rearranged: it keeps its own heading, its own
 * cards, its own column width and its own spacing. What moves is the section's
 * content as one block — starting just past the right edge, finishing just past
 * the left one — over its own full-width background, so the band stays the
 * colour it always was while the content travels across it.
 *
 * The section becomes a spacer of one screen plus the distance the block has to
 * cover; the `.h-viewport` inside it is sticky for the length of that spacer and
 * is what pins the screen. The scroll distance and the distance travelled are
 * the same number, so the block moves with the wheel a pixel for a pixel.
 *
 * Below 1024px and under `prefers-reduced-motion` none of this runs: the panel
 * and the slide are ordinary divs, the section is the height it always was, and
 * both sections are exactly what they were before.
 */
export function useSectionSlide(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const panel = section.querySelector<HTMLElement>(".h-viewport");
    const slide = section.querySelector<HTMLElement>(".h-slide");
    if (!panel || !slide) return;

    const wide = window.matchMedia("(min-width: 1024px)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let trigger: ScrollTrigger | null = null;
    let frame = 0;

    const clear = () => {
      trigger?.kill();
      trigger = null;
      section.style.removeProperty("height");
      section.style.removeProperty("scroll-margin-top");
      gsap.set(slide, { clearProps: "transform" });
    };

    const build = () => {
      clear();
      if (!wide.matches || calm.matches) return;

      // A sliver of the block stays inside the window at both ends. Carrying it
      // the whole way out leaves a screen of empty band on either side of every
      // crossing, and four of those on the page read as blank space rather than
      // as movement — the section is meant to look like a fixed sheet with the
      // content sliding across it, so something has to be on the sheet.
      const content = (slide.firstElementChild as HTMLElement | null) ?? slide;
      const box = panel.getBoundingClientRect();
      const block = content.getBoundingClientRect();
      const shift = new DOMMatrixReadOnly(getComputedStyle(slide).transform || "none").m41 || 0;
      const left = block.left - box.left - shift;
      const vw = panel.clientWidth;
      const sliver = Math.round(vw * 0.3);
      const from = Math.round(vw - sliver - left);
      const to = Math.round(sliver - left - block.width);
      const travel = from - to;
      if (travel < 32) return;

      section.style.height = `${Math.round(window.innerHeight + travel)}px`;

      // A jump from the nav should land where the section can be read, not on
      // the empty band it starts from: land halfway through the travel, where
      // the block is sitting in the middle of the window. The 128 is the header
      // and the anchor offset the smooth scroll adds on top of it.
      section.style.scrollMarginTop = `${-(128 + Math.round(travel / 2))}px`;

      trigger = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        // Straight off the scroll position: Lenis is already smoothing the
        // scroll, and a second easing layer would lag behind the finger.
        onUpdate: (self) => gsap.set(slide, { x: from - travel * self.progress }),
        onRefresh: (self) => gsap.set(slide, { x: from - travel * self.progress }),
        invalidateOnRefresh: true,
      });

      // The section just changed height, so everything after it moved too.
      ScrollTrigger.refresh();
    };

    build();

    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(build);
    };
    window.addEventListener("resize", onResize);
    wide.addEventListener("change", build);
    calm.addEventListener("change", build);
    document.fonts?.ready.then(build).catch(() => {});

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      wide.removeEventListener("change", build);
      calm.removeEventListener("change", build);
      clear();
    };
  }, [ref]);
}

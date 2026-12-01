import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "./useSmoothScroll";

gsap.registerPlugin(ScrollTrigger);

/**
 * Reveals a *group* of real elements without adding a wrapper.
 *
 * The wrapper approach can't be used where children are grid items or a
 * `position: sticky` column — a wrapper either becomes a broken grid cell or
 * releases the sticky child. This selects the elements that already exist, so
 * layout is untouched.
 *
 * Same contract as `Reveal`: opacity and transform only, plays once, and the
 * element's natural state is the finished state, so no-JS and reduced-motion
 * both show a complete page.
 */
export function useRevealGroup(selector: string, stagger = 0.08, y = 22) {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const targets = gsap.utils.toArray<HTMLElement>(selector, scope.current);
      if (!targets.length) return;

      const tweens = targets.map((el, index) =>
        gsap.from(el, {
          opacity: 0,
          y,
          duration: 0.7,
          delay: index * stagger,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        }),
      );

      return () => {
        tweens.forEach((tween) => {
          tween.scrollTrigger?.kill();
          tween.kill();
          gsap.set(tween.targets(), { clearProps: "opacity,transform" });
        });
      };
    },
    { scope },
  );

  return scope;
}

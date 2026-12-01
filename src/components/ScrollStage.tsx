import { type ReactNode, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";

gsap.registerPlugin(ScrollTrigger);

/**
 * Two panels share one stage.
 *
 * The stage is a tall section; a full-height sticky box sits inside it and the
 * sections scroll *over* each other as the stage advances. Each child panel is
 * fixed to the top of the viewport while its slice of the stage goes by, so the
 * second panel slides up and covers the first — the effect from the reference.
 *
 * The spring comes from ScrollTrigger's scrub. Scrub eases the panel's position
 * toward the scroll position instead of snapping to it, which is what gives the
 * movement its weight; in behaviour that is a critically-damped spring, and it
 * is what the reference's `spring()` is doing too. No pin — the section is
 * already tall, so nothing is injected into the DOM and nothing is torn down.
 *
 * Only for `(min-width: 1024px)`, and just translation of the last panel: the
 * first panel is never moved, and nothing is hidden or faded. Reduced motion and
 * narrow screens get the plain stacking page.
 */
export default function ScrollStage({ children }: { children: [ReactNode, ReactNode] }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const stage = stageRef.current;
      const cover = coverRef.current;
      if (!stage || !cover || prefersReducedMotion()) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const tween = gsap.fromTo(
          cover,
          { yPercent: 0 },
          {
            yPercent: -8,
            ease: "none",
            scrollTrigger: {
              trigger: stage,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.9,
            },
          },
        );

        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
          gsap.set(cover, { clearProps: "transform" });
        };
      });

      return () => mm.revert();
    },
    { scope: stageRef },
  );

  return (
    <div ref={stageRef} className="relative lg:h-[200vh]">
      <div className="lg:sticky lg:top-0 lg:h-svh lg:overflow-hidden">
        <div className="lg:flex lg:h-full lg:flex-col">
          <div className="lg:relative lg:z-0 lg:flex-1 lg:overflow-hidden">{children[0]}</div>
          <div
            ref={coverRef}
            className="lg:relative lg:z-10 lg:flex-1 lg:overflow-hidden lg:rounded-t-[28px] lg:shadow-[0_-18px_50px_rgba(0,0,0,0.10)]"
          >
            {children[1]}
          </div>
        </div>
      </div>
    </div>
  );
}

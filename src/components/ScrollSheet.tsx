import { type ReactNode, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";

gsap.registerPlugin(ScrollTrigger);

/**
 * A section that arrives as a sheet.
 *
 * The previous version put two whole sections inside one viewport, which made
 * Products cover Divisions before the reader had scrolled at all and cut the
 * division cards in half. Sections are now their natural height and nothing is
 * clipped: the sheet simply lifts into place as it reaches the viewport, and
 * its rounded top and shadow let it overlap the bottom padding of the section
 * above so the edge reads as a sheet landing rather than a rule.
 *
 * The overlap is margin, not transform, so the resting page is already correct.
 * The only animated property is y, scrubbed so the movement has weight.
 *
 * Desktop only, and no motion at all under reduced motion.
 */
export default function ScrollSheet({ children }: { children: ReactNode }) {
  const sheetRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const sheet = sheetRef.current;
      if (!sheet || prefersReducedMotion()) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const tween = gsap.fromTo(
          sheet,
          { y: () => window.innerHeight * 0.22 },
          {
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: sheet,
              start: "top bottom",
              end: "top 45%",
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          },
        );

        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
          gsap.set(sheet, { clearProps: "transform" });
        };
      });

      return () => mm.revert();
    },
    { scope: sheetRef },
  );

  return (
    <div
      ref={sheetRef}
      className="relative z-10 bg-[#fbfbfd] lg:-mt-20 lg:rounded-t-[28px] lg:shadow-[0_-20px_60px_rgba(0,0,0,0.07)]"
    >
      {children}
    </div>
  );
}

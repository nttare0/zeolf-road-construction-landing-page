import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";

gsap.registerPlugin(ScrollTrigger);

type Props = {
  children: React.ReactNode;
  className?: string;
  /** Seconds of delay, for staggering sibling groups. */
  delay?: number;
  /** Starting offset in px. 0 fades without moving. */
  y?: number;
  /** Fraction of the element that must be visible before it plays. */
  amount?: number;
};

/**
 * The page's single entrance primitive.
 *
 * Everything that appears on scroll does it through this component, so the
 * whole page shares one easing, one distance and one duration. That is what
 * makes motion read as a system rather than a series of effects.
 *
 * Rules it follows (animation-performance):
 * - `opacity` and `transform` only — both composite, neither triggers layout.
 * - `once: true`. Entrances play a single time; content that re-animates every
 *   time it scrolls past is a distraction, not a delight.
 * - The *finished* state is the markup's natural state. GSAP sets the start
 *   values, not the end values, so if JS never runs — or motion is reduced —
 *   the page is complete and readable.
 * - No `will-change`: the browser already promotes opacity/transform, and
 *   promoting every section would cost GPU memory for nothing.
 */
export default function Reveal({ children, className, delay = 0, y = 24, amount = 0.2 }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const el = ref.current;
      if (!el) return;

      const tween = gsap.from(el, {
        opacity: 0,
        y,
        duration: 0.7,
        delay,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: `top ${Math.round((1 - amount) * 100)}%`,
          once: true,
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        // Leave the element in its natural, fully visible state.
        gsap.set(el, { clearProps: "opacity,transform" });
      };
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

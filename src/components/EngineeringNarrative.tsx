import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import CountUp from "./reactbits/CountUp";
import { narrative } from "../config/zeolfConfig";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";

gsap.registerPlugin(ScrollTrigger);

/**
 * Dark pinned narrative: statement lines illuminate #424245 → #f5f5f7
 * sequentially as the user scrolls (scrubbed, colour only — no layout work).
 * Metrics count via React Bits CountUp.
 */
export default function EngineeringNarrative() {
  const sectionRef = useRef<HTMLElement>(null);
  const linesRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        gsap.set(".narrative-line", { color: "#f5f5f7" });
        return;
      }
      // No pin: the section is read in place. Lines illuminate in sequence as
      // the block enters the viewport, so scrolling is never hijacked.
      const lines = linesRef.current?.querySelectorAll(".narrative-line") ?? [];
      gsap.fromTo(
        lines,
        { color: "#424245" },
        {
          color: "#f5f5f7",
          ease: "none",
          stagger: 0.18,
          scrollTrigger: {
            trigger: linesRef.current,
            start: "top 78%",
            end: "bottom 55%",
            scrub: 0.5,
          },
        },
      );
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className="bg-black px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto w-full max-w-4xl">
        <div ref={linesRef}>
          {narrative.lines.map((line, i) => (
            <p
              key={line}
              className={`narrative-line display-tight text-[30px] font-semibold leading-[1.15] sm:text-[44px] lg:text-[56px] ${
                i > 0 ? "mt-3" : ""
              }`}
              style={{ color: "#424245" }}
            >
              {line}
            </p>
          ))}
        </div>

        <dl className="mt-16 grid grid-cols-1 gap-8 border-t border-white/12 pt-10 sm:grid-cols-3">
          {narrative.metrics.map((metric) => (
            <div key={metric.label}>
              <dt className="order-2 mt-1 text-[14px] text-[#acacac]">{metric.label}</dt>
              <dd className="tnum display-tight text-[40px] font-semibold leading-none text-[#f5f5f7] sm:text-[48px]">
                <CountUp
                  to={metric.value}
                  suffix={metric.suffix}
                  decimals={metric.decimals}
                  duration={2}
                  easing="easeOut"
                  trigger="view"
                />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

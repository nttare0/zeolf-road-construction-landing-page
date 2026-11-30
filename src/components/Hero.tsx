import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight } from "lucide-react";
import BlurText from "./reactbits/BlurText";
import { brand } from "../config/zeolfConfig";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";

gsap.registerPlugin(ScrollTrigger);

/**
 * Full-bleed pinned hero. The aerial frame scales 0.88 → 1.0 on scroll
 * (transform only, scrubbed). Headline enters once via React Bits BlurText.
 */
export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        frameRef.current,
        { scale: 0.88, opacity: 0.6 },
        {
          scale: 1,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        },
      );
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} id="top" className="bg-[#fbfbfd] px-4 pb-16 pt-24 sm:px-6 sm:pt-28">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <BlurText
            text={brand.heroHeadline}
            className="display-tight justify-center text-[44px] font-semibold leading-[1.05] text-[#1d1d1f] sm:text-[64px] lg:text-[80px]"
            animateBy="words"
            direction="top"
            trigger="load"
            blur={8}
            distance={24}
            stepDuration={0.45}
          />
          <p className="mx-auto mt-6 max-w-2xl text-[17px] leading-relaxed text-[#656565] sm:text-[19px]">
            {brand.heroSub}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={brand.heroPrimaryCta.href}
              className="btn-press inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0071e3] px-7 py-3 text-[15px] font-medium text-white hover:bg-[#0077ed] sm:w-auto"
            >
              {brand.heroPrimaryCta.label}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={brand.heroSecondaryCta.href}
              className="btn-press inline-flex w-full items-center justify-center rounded-full border border-[#0071e3] px-7 py-3 text-[15px] font-medium text-[#0071e3] hover:bg-[#0071e3]/5 sm:w-auto"
            >
              {brand.heroSecondaryCta.label}
            </a>
          </div>
        </div>

        <div ref={frameRef} className="photo-zoom mt-12 overflow-hidden rounded-3xl shadow-[0_24px_64px_-24px_rgba(0,0,0,0.35)]">
          <img
            src="/images/hero-aerial.jpg"
            alt="Aerial view of a complex highway interchange at golden hour"
            className="aspect-[16/10] w-full object-cover sm:aspect-[21/9]"
            loading="eager"
          />
        </div>
      </div>
    </section>
  );
}

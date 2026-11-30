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
 * Hero — large type, one photograph, nothing else.
 *
 * Deliberately minimal: no scrim, no in-image overlays, no scroll cue, no
 * frame that opens on scroll. The only motion is the headline's one-shot
 * BlurText reveal and a single scrubbed `scale()` on the photograph, which is
 * a composite-only property (see animation-performance: never animate
 * padding/margin/border-radius on a scroll-driven element).
 */
export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        mediaRef.current,
        { scale: 1.06 },
        {
          scale: 1,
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
    <section ref={sectionRef} id="top" className="bg-[#fbfbfd] px-4 pb-14 pt-16 sm:px-6 sm:pb-20 sm:pt-24">
      <div className="mx-auto max-w-6xl">
        <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-[#86868b]">
          {brand.region} · Road infrastructure
        </p>

        <BlurText
          text={brand.heroHeadline}
          className="display-tight mt-5 max-w-4xl text-[44px] font-semibold leading-[0.95] text-[#1d1d1f] sm:text-[72px] lg:text-[88px]"
          animateBy="words"
          direction="top"
          trigger="load"
          blur={6}
          distance={16}
          stepDuration={0.38}
        />

        <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-[#656565] sm:text-[19px]">{brand.heroSub}</p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a
            href={brand.heroPrimaryCta.href}
            className="btn-press inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0071e3] px-7 py-3 text-[15px] font-medium text-white hover:bg-[#0077ed] sm:w-auto"
          >
            {brand.heroPrimaryCta.label}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={brand.heroSecondaryCta.href}
            className="btn-press inline-flex w-full items-center justify-center rounded-full border border-black/12 px-7 py-3 text-[15px] font-medium text-[#1d1d1f] hover:bg-[#f5f5f7] sm:w-auto"
          >
            {brand.heroSecondaryCta.label}
          </a>
        </div>

        <div className="mt-12 overflow-hidden rounded-3xl bg-[#f5f5f7] sm:mt-14">
          <div ref={mediaRef} className="h-full w-full will-change-transform">
            <img
              src="/images/interchange-aerial.jpg"
              alt="Aerial view of a multi-level highway interchange with sweeping flyovers"
              className="aspect-[4/3] h-full w-full object-cover sm:aspect-[16/9] lg:aspect-[21/9]"
              loading="eager"
              fetchPriority="high"
            />
          </div>
        </div>

        <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-black/8 pt-6 sm:mt-12">
          {[
            { value: "850+ km", label: "Roads built" },
            { value: "99.4%", label: "Compaction standard" },
            { value: "24/7", label: "Asphalt plant supply" },
          ].map((stat) => (
            <div key={stat.label}>
              <dd className="tnum display-tight text-[24px] font-semibold leading-none text-[#1d1d1f] sm:text-[32px]">
                {stat.value}
              </dd>
              <dt className="mt-2 text-[12px] leading-snug text-[#86868b] sm:text-[13px]">{stat.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

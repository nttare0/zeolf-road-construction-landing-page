import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight } from "lucide-react";
import BlurText from "./reactbits/BlurText";
import CountUp from "./reactbits/CountUp";
import { brand } from "../config/zeolfConfig";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";

gsap.registerPlugin(ScrollTrigger);

const stats = [
  { to: 850, suffix: "+", unit: "km", label: "Roads built", decimals: 0 },
  { to: 99.4, suffix: "", unit: "%", label: "Compaction standard", decimals: 1 },
  { to: 24, suffix: "/7", unit: "", label: "Asphalt plant supply", decimals: 0 },
];

/**
 * Hero.
 *
 * The claim leads and the photograph follows, full-bleed, as proof rather than
 * as the headline. Our photography is licensed aerial work, not commissioned
 * brand imagery, so it is deliberately kept shorter than the type: the page
 * opens on what Zeolf says, not on a stock frame occupying most of the screen.
 *
 * One photograph, one scrubbed `scale()` (composite only), one one-shot text
 * reveal. Nothing in the layout tier animates.
 */
export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      // A slow push-in on the frame: depth without moving the composition. The
      // image starts oversized so the crop can only tighten, never letterbox.
      gsap.fromTo(
        mediaRef.current,
        { scale: 1 },
        {
          scale: 1.06,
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
    <section ref={sectionRef} id="top" className="bg-[#ffffff] pt-14 sm:pt-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6e6e73]">
          {brand.region} · Road infrastructure
        </p>

        <BlurText
          as="h1"
          text={brand.heroHeadline}
          className="display-tight mt-6 max-w-[16ch] text-[52px] font-semibold leading-[0.92] tracking-[-0.035em] text-[#1d1d1f] sm:text-[80px] lg:text-[104px]"
          animateBy="words"
          direction="top"
          trigger="load"
          blur={6}
          distance={18}
          stepDuration={0.38}
        />

        <p className="mt-7 max-w-[52ch] text-[18px] leading-[1.55] text-[#707070] sm:text-[20px]">
          {brand.heroSub}
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
          <a
            href={brand.heroPrimaryCta.href}
            className="btn-press inline-flex items-center justify-center gap-2 rounded-full bg-[#0071e3] px-7 py-3.5 text-[15px] font-medium text-white hover:bg-[#0077ed]"
          >
            {brand.heroPrimaryCta.label}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={brand.heroSecondaryCta.href}
            className="group inline-flex items-center gap-1.5 text-[15px] font-medium text-[#0066cc] hover:text-[#0071e3]"
          >
            {brand.heroSecondaryCta.label}
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 ease-[var(--ease-out)] group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <dl className="mt-9 grid grid-cols-3 divide-x divide-black/8 border-y border-black/8 sm:mt-10">
          {stats.map((stat, index) => (
            <div key={stat.label} className={`py-6 ${index === 0 ? "pr-2.5 sm:pr-4" : "px-2.5 sm:px-4"} sm:py-7`}>
              <dd className="tnum display-tight flex items-baseline gap-0.5 text-[26px] font-semibold leading-[1.15] text-[#1d1d1f] sm:text-[34px]">
                <CountUp
                  to={stat.to}
                  from={0}
                  suffix={stat.suffix}
                  decimals={stat.decimals}
                  duration={1.2}
                  easing="expo"
                  trigger="view"
                />
                {stat.unit && (
                  <span className="text-[14px] font-medium text-[#6e6e73] sm:text-[16px]">{stat.unit}</span>
                )}
              </dd>
              <dt className="mt-2.5 text-[12px] leading-snug text-[#6e6e73] sm:text-[13px]">{stat.label}</dt>
            </div>
          ))}
        </dl>
      </div>

      {/* Full-bleed: the horizon runs edge to edge, under the type. */}
      <div className="relative mx-auto mt-8 h-[clamp(240px,40svh,500px)] max-w-[1600px] overflow-hidden sm:mt-12">
        <div ref={mediaRef} className="h-full w-full will-change-transform">
          <img
            // The band is full-bleed: 390px on a phone, 768 on a tablet, up to
            // 1526 at the widest breakpoint. The old single 1400px file was
            // handed to every one of them.
            src="/images/responsive/interchange-aerial-1400.webp"
            srcSet="/images/responsive/interchange-aerial-640.webp 640w,
                    /images/responsive/interchange-aerial-960.webp 960w,
                    /images/responsive/interchange-aerial-1400.webp 1400w"
            sizes="(min-width: 1600px) 1600px, 100vw"
            alt="Aerial view of a multi-level highway interchange with sweeping flyovers"
            width={1400}
            height={875}
            className="h-full w-full object-cover"
            loading="eager"
            fetchPriority="high"
          />
        </div>
      </div>
    </section>
  );
}

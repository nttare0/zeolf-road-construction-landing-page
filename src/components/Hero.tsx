import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, ChevronDown } from "lucide-react";
import BlurText from "./reactbits/BlurText";
import { brand } from "../config/zeolfConfig";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";

gsap.registerPlugin(ScrollTrigger);

/**
 * Hero — a framed photograph with the statement set into it.
 *
 * The frame keeps a visible margin to the viewport edges (rounded-3xl), so it
 * reads as a showcase rather than a background image. On scroll the frame
 * expands toward full-bleed, the copy drifts and fades, and the photograph
 * counter-scales inside its mask — transform and opacity only, fully scrubbed.
 * The scroll cue doubles as a link to the next section, so scrolling has an
 * obvious affordance.
 */
export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLAnchorElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.7,
        },
      });

      // Frame opens toward full-bleed: padding is animated on the frame itself,
      // which (unlike margin auto) is a cheap, reliable layout interpolation.
      tl.fromTo(
        frameRef.current,
        { paddingInline: 24, paddingBlock: 16, borderRadius: 28 },
        { paddingInline: 0, paddingBlock: 0, borderRadius: 0, ease: "none" },
        0,
      )
        // Media counter-moves inside the mask — depth without layout shift.
        .fromTo(mediaRef.current, { scale: 1.16, yPercent: -2 }, { scale: 1, yPercent: 2, ease: "none" }, 0)
        // Copy lifts and fades as the frame takes over.
        .to(copyRef.current, { yPercent: -18, opacity: 0, ease: "none" }, 0)
        .to(cueRef.current, { opacity: 0, ease: "none" }, 0);

      // Subtle idle drift on the cue so it reads as interactive.
      gsap.to(".hero-cue-dot", {
        y: 4,
        repeat: -1,
        yoyo: true,
        duration: 1.1,
        ease: "sine.inOut",
      });
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} id="top" className="relative bg-[#fbfbfd] px-4 pb-14 pt-20 sm:px-6 sm:pb-20 sm:pt-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-8">
          <p className="inline-flex items-center gap-2 rounded-full border border-black/8 bg-white/70 px-3 py-1 text-[12px] font-medium text-[#656565] backdrop-blur-sm">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#0071e3] opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#0071e3]" />
            </span>
            {brand.region}
          </p>
          <p className="tnum hidden text-[12px] uppercase tracking-[0.14em] text-[#acacac] sm:block">
            {brand.focus.join(" · ")}
          </p>
        </div>

        <div
          ref={frameRef}
          className="relative overflow-hidden rounded-[28px] bg-[#fbfbfd] shadow-[0_40px_90px_-50px_rgba(0,0,0,0.6)]"
        >
          <div className="relative overflow-hidden rounded-[inherit] bg-[#1d1d1f]">
          <div ref={mediaRef} className="absolute inset-0 will-change-transform">
            <img
              src="/images/hero-aerial.jpg"
              alt="Aerial view of a complex highway interchange at golden hour"
              className="h-full w-full object-cover"
              loading="eager"
              fetchPriority="high"
            />
          </div>

          {/* Legibility scrim: dark at the base, clear at the top */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/25"
            aria-hidden="true"
          />

          <div className="relative flex min-h-[72svh] flex-col justify-end p-6 sm:min-h-[78svh] sm:p-10 lg:p-14">
            <div ref={copyRef} className="max-w-2xl">
              <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-white/60">Road infrastructure</p>
              <BlurText
                text={brand.heroHeadline}
                className="display-tight mt-4 text-[42px] font-semibold leading-[0.98] text-white sm:text-[64px] lg:text-[76px]"
                animateBy="words"
                direction="top"
                trigger="load"
                blur={10}
                distance={28}
                stepDuration={0.42}
              />
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/75 sm:text-[17px]">{brand.heroSub}</p>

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
                  className="btn-press inline-flex w-full items-center justify-center rounded-full border border-white/25 bg-white/10 px-7 py-3 text-[15px] font-medium text-white backdrop-blur-sm hover:bg-white/20 sm:w-auto"
                >
                  {brand.heroSecondaryCta.label}
                </a>
              </div>
            </div>

            {/* Spec strip — the numbers that make the claim concrete */}
            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-5 sm:mt-12 sm:max-w-md">
              {[
                { value: "850+ km", label: "Roads built" },
                { value: "99.4%", label: "Compaction" },
                { value: "24/7", label: "Plant supply" },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="order-2 text-[11px] uppercase tracking-[0.1em] text-white/50">{stat.label}</dt>
                  <dd className="tnum display-tight text-[18px] font-semibold text-white sm:text-[22px]">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          </div>
        </div>

        <a
          ref={cueRef}
          href="#divisions"
          className="group mt-6 flex w-fit items-center gap-2 rounded-full text-[13px] font-medium text-[#656565] transition-colors hover:text-[#1d1d1f]"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-black/12 bg-white">
            <ChevronDown className="hero-cue-dot h-3.5 w-3.5" aria-hidden="true" />
          </span>
          Scroll to explore the divisions
        </a>
      </div>
    </section>
  );
}

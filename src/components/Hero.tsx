import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, ChevronRight } from "lucide-react";
import BlurText from "./reactbits/BlurText";
import { brand, productCategories, products } from "../config/zeolfConfig";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";
import { cta, cta2 } from "../lib/controls";
import { RollLabel } from "./RollLabel";

gsap.registerPlugin(ScrollTrigger);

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
    <section
      ref={sectionRef}
      id="top"
      // The gallery stage. Apple's launch hero is white, centred and contained —
      // the product render is the event and the type sits quietly above it. The
      // old hero was left-aligned and full-bleed, which read as an agency site
      // opening on a photograph. This is a supplier opening on its range.
      className="bg-[#ffffff] pt-24 sm:pt-28 lg:pt-32"
    >
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <p className="font-[family-name:var(--font-sf-pro-display)] text-[21px] font-semibold leading-none tracking-[0.231px] text-[#1d1d1f]">
          Zeolf · {brand.region}
        </p>

        <BlurText
          as="h1"
          text={brand.heroHeadline}
          // 80px/600 at 84px line height and -1.2px tracking, per the reference.
          // Below sm it steps down but keeps the tight leading: the point of the
          // treatment is that the biggest type feels compact, not promotional.
          className="mx-auto mt-5 max-w-[15ch] text-balance text-[44px] font-semibold leading-[0.94] tracking-[-0.8px] text-[#1d1d1f] sm:text-[80px] sm:leading-[84px] sm:tracking-[-1.2px]"
          animateBy="words"
          direction="top"
          trigger="load"
          blur={6}
          distance={18}
          stepDuration={0.38}
        />

        <p className="mx-auto mt-6 max-w-[46ch] text-[17px] leading-[1.47] tracking-[-0.374px] text-[#707070] sm:text-[19px]">
          {brand.heroSub}
        </p>
      </div>

      {/*
        The render, then the callout that floats on it. One blue action on the
        page, and it lives in the callout — not beside the headline. Two filled
        pills above the fold is two primary actions, which is the thing the
        reference is careful not to do.
      */}
      <div className="relative mx-auto mt-10 max-w-[1600px] sm:mt-14">
        <div
          ref={mediaRef}
          className="relative z-0 h-[clamp(260px,44svh,560px)] w-full overflow-hidden will-change-transform sm:h-[clamp(320px,52svh,640px)]"
        >
          <img
            src="/images/responsive/interchange-aerial-1400.webp"
            srcSet="/images/responsive/interchange-aerial-640.webp 640w,
                    /images/responsive/interchange-aerial-960.webp 960w,
                    /images/responsive/interchange-aerial-1400.webp 1400w"
            sizes="(min-width: 1600px) 1600px, 100vw"
            alt="Aerial view of a multi-level highway interchange north of Kigali, with sweeping flyovers crossing a dual carriageway through green hills"
            width={1400}
            height={875}
            className="h-full w-full object-cover"
            loading="eager"
            fetchPriority="high"
          />
        </div>

        {/* Floating callout: white, 28px, shadowless, set against the photograph
            the way Apple floats pricing over a device render.

            It only floats where there is photograph to float over. The band is
            260px tall on a phone and this card is most of that, so on a small
            screen it sits under the image instead of on top of it — the same
            card, in flow, still white on white with the hairline edge doing the
            separating. */}
        <div className="inset-x-0 bottom-0 z-10 flex justify-center px-4 sm:absolute sm:pb-8">
          <div className="w-full max-w-md rounded-[28px] bg-[#ffffff] p-[28px] text-left ring-1 ring-[#d6d6d6] sm:ring-0">
            <p className="font-[family-name:var(--font-sf-pro-display)] text-[14px] font-semibold leading-[1.21] text-[#1d1d1f]">
              {products.length} product lines · {productCategories.length - 1} categories
            </p>
            <p className="mt-1.5 text-[12px] leading-[1.33] tracking-[-0.12px] text-[#707070]">
              Priced on volume and distance from Kicukiro. Quoted within one working day.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <a
                href={brand.heroPrimaryCta.href}
                className={`${cta} min-h-9 rounded-full px-4 text-[12px] tracking-[-0.12px]`}
              >
                <RollLabel>
                  {brand.heroPrimaryCta.label}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </RollLabel>
              </a>
              <a href={brand.heroSecondaryCta.href} className={`${cta2} quiet-step min-h-9 text-[12px]`}>
                {brand.heroSecondaryCta.label}
                <ChevronRight className="quiet-step__arrow h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

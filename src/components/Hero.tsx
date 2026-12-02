import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, ChevronRight } from "lucide-react";
import BlurText from "./reactbits/BlurText";
import { brand, narrative, products } from "../config/zeolfConfig";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";
import { cta, cta2 } from "../lib/controls";
import { RollLabel } from "./RollLabel";

gsap.registerPlugin(ScrollTrigger);

/**
 * The figures, in the order a buyer checks them: what is in the range, whether
 * it can be supplied now, and who has used it.
 *
 * The count is read from the catalogue rather than typed, because it was typed
 * and it drifted: the products page announced "05 product lines" on a page that
 * listed six. The other two are the company's own record, and the figure shown
 * is the figure — nothing here is generated at runtime.
 */
const stats = [
  // "06" was paired with "4 categories in stock" for a while: the value counted
  // products and the label counted categories, so the row read as one number and
  // contradicted itself. One count, one noun.
  { value: String(products.length).padStart(2, "0"), unit: "", label: "Product lines" },
  narrative.metrics[0],
  narrative.metrics[1],
];

/**
 * Hero.
 *
 * The claim leads and the photograph follows, full-bleed, as proof rather than
 * as the headline. Our photography is licensed aerial work, not commissioned
 * brand imagery, so it is deliberately kept shorter than the type: the page
 * opens on what Zeolf sells, not on a stock frame occupying most of the screen.
 *
 * The two buttons are the two halves of the business in reading order: the
 * range first, because that is what most arrivals want, then the work that
 * proves the range is used well.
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
        {/* The eyebrow line ("Rwanda & East Africa · Road infrastructure") used to
            sit here. Removed on request; the headline now starts the section, so
            its top margin carries the whole gap below the header. */}
        <BlurText
          as="h1"
          text={brand.heroHeadline}
          className="display-tight max-w-[16ch] text-[52px] font-semibold leading-[0.92] tracking-[-0.035em] text-[#1d1d1f] sm:text-[80px] lg:text-[104px]"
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
          {/* The one primary action on the page. Label rolls up on a fine
              pointer; on touch it is simply a button that presses. */}
          <a href={brand.heroPrimaryCta.href} className={`${cta} px-7`}>
            <RollLabel>
              {brand.heroPrimaryCta.label}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </RollLabel>
          </a>
          {/* Secondary: a chevron that steps forward, not a second blue pill.
              Two filled buttons side by side is two primary actions. */}
          <a href={brand.heroSecondaryCta.href} className={`${cta2} quiet-step`}>
            {brand.heroSecondaryCta.label}
            <ChevronRight className="quiet-step__arrow h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <dl className="mt-9 grid grid-cols-3 divide-x divide-black/8 border-y border-black/8 sm:mt-10">
          {stats.map((stat, index) => (
            <div key={stat.label} className={`py-6 ${index === 0 ? "pr-2.5 sm:pr-4" : "px-2.5 sm:px-4"} sm:py-7`}>
              <dd className="tnum display-tight flex items-baseline gap-0.5 text-[26px] font-semibold leading-[1.15] text-[#1d1d1f] sm:text-[34px]">
                {/*
                  The true figure, on the page from the first paint. This used
                  to be a count-up from zero over 1.2s, which meant a crawler,
                  a link-preview fetch, a screenshot or a reader who arrived
                  mid-tween could see "828+" where the plant has built 850. A
                  headline number is not the place for a 1.2-second lie; the
                  stat row already has its entrance from the scroll reveal.
                */}
                <span>{stat.value}</span>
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
            alt="Aerial view of a multi-level highway interchange north of Kigali, with sweeping flyovers crossing a dual carriageway through green hills"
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

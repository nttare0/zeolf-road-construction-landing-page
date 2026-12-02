import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight } from "lucide-react";
import BlurText from "./reactbits/BlurText";
import { brand } from "../config/zeolfConfig";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";
import { cta, cta2 } from "../lib/controls";
import { RollLabel } from "./RollLabel";
import { responsiveSrc, responsiveSrcSet } from "../lib/images";

gsap.registerPlugin(ScrollTrigger);

/**
 * The opening statement.
 *
 * This used to be the centred gallery hero: eyebrow, 80px centred headline,
 * centred paragraph, photograph underneath with a pricing card floating on it.
 * That composition is Apple's, and it says nothing a road-materials buyer
 * needs on arrival — no outcome, no proof, and on a phone no button at all.
 *
 * It is now left-aligned and states the offer, with the four numbers a buyer
 * checks first sitting beside it. The photograph is a band below the claim, not
 * the frame around it, and it is a Zeolf job rather than a borrowed motorway.
 */

const proof = [
  { value: "850 km", label: "of road laid by our crews" },
  { value: "470 mm", label: "bound pavement, 20-year design" },
  { value: "6", label: "product lines from one site" },
  { value: "1 day", label: "to a quoted price" },
];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        mediaRef.current,
        { scale: 1 },
        {
          scale: 1.04,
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
    <section ref={sectionRef} id="top" className="bg-paper pt-20 sm:pt-24 lg:pt-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="lg:grid lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <p className="text-[14px] font-semibold text-accent">
              Zeolf · {brand.region}
            </p>

            <BlurText
              as="h1"
              text={brand.heroHeadline}
              className="mt-4 max-w-[18ch] text-[40px] font-semibold leading-[0.98] tracking-[-0.02em] text-ink sm:text-[60px] lg:text-[68px]"
              animateBy="words"
              direction="top"
              trigger="load"
              blur={6}
              distance={18}
              stepDuration={0.38}
            />

            <p className="mt-6 max-w-[54ch] text-[17px] leading-[1.5] text-quiet sm:text-[19px]">
              {brand.heroSub}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <a href={brand.heroPrimaryCta.href} className={cta}>
                <RollLabel>
                  {brand.heroPrimaryCta.label}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </RollLabel>
              </a>
              <a href={brand.heroSecondaryCta.href} className={cta2}>
                {brand.heroSecondaryCta.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* The numbers a buyer checks before reading anything else. */}
          <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-hairline lg:col-span-5 lg:mt-0">
            {proof.map((item) => (
              <div key={item.value} className="bg-card p-5">
                <dt className="tnum text-[26px] font-semibold leading-none tracking-[-0.02em] text-ink">
                  {item.value}
                </dt>
                <dd className="mt-2 text-[14px] leading-snug text-quiet">{item.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <figure className="mt-12 sm:mt-16">
        <div className="relative overflow-hidden">
          <div ref={mediaRef} className="aspect-[16/10] w-full sm:aspect-[21/8]">
            <img
              src={responsiveSrc("/images/grader.webp")}
              srcSet={responsiveSrcSet("/images/grader.webp")}
              sizes="100vw"
              alt="A motor grader cutting a laterite feeder road through green hills, with the finished road surface behind it"
              width={960}
              height={600}
              className="h-full w-full object-cover"
              loading="eager"
              fetchPriority="high"
            />
          </div>
        </div>
        <figcaption className="mx-auto mt-3 max-w-6xl px-4 text-[14px] text-muted sm:px-6">
          Earthworks on a rural feeder road. Zeolf lays the pavement it supplies,
          which is why the lot testing and the placement are the same crew.
        </figcaption>
      </figure>
    </section>
  );
}

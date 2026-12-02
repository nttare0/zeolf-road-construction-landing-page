import { useRef } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import SpotlightCard from "./reactbits/SpotlightCard";
import { divisions } from "../config/zeolfConfig";

/**
 * The cards this page shows. A division marked `hiddenFromHomepage` is still a
 * real division — it keeps its nav entry, footer link, quote-form option,
 * structured data and /site.txt entry — it just does not take a panel here.
 */
const shown = divisions.filter((division) => !division.hiddenFromHomepage);
import { useScrollReveal } from "../hooks/useScrollReveal";
import { useCardPhotoMotion } from "../hooks/useCardPhotoMotion";
import { asset } from "../lib/base";
import { responsiveSrc, responsiveSrcSet } from "../lib/images";

/**
 * Core Infrastructure Divisions.
 *
 * The one wide moment on the page. Every other section sits inside max-w-6xl,
 * so this one is built to run almost edge to edge: on large screens the three
 * divisions become a single row of tall image-led panels, which gives the page
 * a crescendo instead of six sections all at the same volume.
 *
 * Below xl it falls back to the 2-up bento rather than squeezing three columns
 * into a narrow screen. The grid is sized from the cards that are actually
 * shown, so removing a division narrows the row instead of leaving a gap.
 *
 * The heading stays inside the normal measure, so the section reads as a
 * deliberate broadening rather than a mistake in the grid.
 */
const REVEAL = [
  { selector: "#divisions .reveal-heading", y: 20 },
  { selector: "#divisions .spotlight-card", y: 24, stagger: 0.07 },
];

export default function Divisions({ onQuote }: { onQuote?: () => void }) {
  useScrollReveal(REVEAL);
  const sectionRef = useRef<HTMLElement>(null);
  useCardPhotoMotion(sectionRef);
  return (
    <section
      id="divisions"
      ref={sectionRef}
      className="bg-[#f5f5f7] py-16 sm:py-20 lg:py-[90px]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="reveal-heading display-tight max-w-2xl text-[36px] font-semibold leading-[1.08] text-[#1d1d1f] sm:text-[52px]">
          What we build with it
        </h2>
        <p className="mt-4 max-w-xl text-[17px] leading-[1.6] text-[#707070]">
          One standard, from subgrade to finished surface: rural feeder roads and high-capacity urban highways,
          houses, sanitation and energy works, and the complex materials all of it is built from. The same crews
          build every part of it.
        </p>
      </div>

      <div
        className={`mt-10 grid grid-cols-1 gap-4 px-4 sm:mt-12 sm:px-6 xl:gap-5 xl:px-5 ${
          shown.length === 2 ? "xl:grid-cols-2" : "xl:grid-cols-3"
        }`}
      >
        {shown.map((division) => (
          <SpotlightCard
            key={division.id}
            id={division.id}
            theme="light"
            elevation="flat"
            spotlightColor="rgba(0,113,227,0.14)"
            intensity={0.9}
            className="card-lift flex flex-col overflow-hidden rounded-[28px] bg-[#ffffff] p-0 text-[#1d1d1f] md:last:col-span-2 xl:last:col-span-1 xl:min-h-[520px]"
          >
            {/* Photograph first and tall: this section leads with evidence,
                unlike every card-only section above it. */}
            <div className="photo-zoom order-1 overflow-hidden aspect-[16/10] xl:aspect-auto xl:h-[56%] xl:shrink-0">
              {/* The wrapper takes the scroll transform; the image keeps its
                  own hover zoom. */}
              <div data-card-photo className="h-full w-full">
                <img
                  src={responsiveSrc(division.image)}
                  srcSet={responsiveSrcSet(division.image)}
                  sizes="(min-width: 1280px) 453px, 100vw"
                  alt={division.imageAlt}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>

            <div className="order-2 flex flex-1 flex-col p-7 sm:p-9 xl:p-[28px]">
              <h3 className="display-tight text-[26px] font-semibold leading-tight xl:text-[26px]">
                {division.title}
              </h3>
              <p className="mt-3 text-[15px] leading-[1.6] text-[#707070]">
                {division.summary}
              </p>
              <ul className="mt-4 space-y-2 xl:mt-5 xl:space-y-2.5">
                {division.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-[14px]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0066cc]" aria-hidden="true" />
                    <span className="text-[#1d1d1f]">{point}</span>
                  </li>
                ))}
              </ul>
              {/* One action per card, and it goes where the label says. The
                  road divisions open the catalogue filtered to the category
                  they supply; housing, sanitation and energy have no catalogue
                  line, so their action opens the quote drawer. Both used to be
                  "Explore division" landing on the same unfiltered anchor. */}
              {division.cta === "quote" && onQuote ? (
                <button
                  type="button"
                  onClick={onQuote}
                  className="quiet-step mt-auto inline-flex min-h-11 w-fit items-center gap-1.5 text-left text-[14px] font-medium text-[#0066cc] hover:text-[#0071e3] xl:mt-6"
                >
                  {division.specLabel}
                  <ArrowUpRight className="quiet-step__arrow h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <a
                  href={
                    division.category
                      ? `${asset("/products")}?category=${encodeURIComponent(division.category)}#catalogue`
                      : `${asset("/products")}#catalogue`
                  }
                  className="quiet-step mt-auto inline-flex min-h-11 w-fit items-center gap-1.5 text-[14px] font-medium text-[#0066cc] hover:text-[#0071e3] xl:mt-6"
                >
                  {division.specLabel}
                  <ArrowUpRight className="quiet-step__arrow h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </SpotlightCard>
        ))}
      </div>
    </section>
  );
}

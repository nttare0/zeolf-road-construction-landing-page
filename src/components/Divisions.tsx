import { ArrowUpRight, Check } from "lucide-react";
import SpotlightCard from "./reactbits/SpotlightCard";
import { divisions } from "../config/zeolfConfig";
import { useScrollReveal } from "../hooks/useScrollReveal";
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
 * into a narrow screen.
 *
 * The heading stays inside the normal measure, so the section reads as a
 * deliberate broadening rather than a mistake in the grid.
 */
const REVEAL = [
  { selector: "#divisions .reveal-heading", y: 20 },
  { selector: "#divisions .spotlight-card", y: 24, stagger: 0.07 },
];

export default function Divisions() {
  useScrollReveal(REVEAL);
  return (
    <section id="divisions" className="bg-[#ffffff] py-16 sm:py-20 lg:py-[90px]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="reveal-heading display-tight max-w-2xl text-[36px] font-semibold leading-[1.08] text-[#1d1d1f] sm:text-[52px]">
          Core Infrastructure Divisions
        </h2>
        <p className="mt-4 max-w-xl text-[17px] leading-[1.6] text-[#707070]">
          Three divisions, one engineering standard — from GPS-guided grading to the final wearing surface.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 px-4 sm:mt-12 sm:px-6 xl:grid-cols-3 xl:gap-5 xl:px-5">
        {divisions.map((division) => (
          <SpotlightCard
            key={division.id}
            id={division.id}
            theme={division.dark ? "dark" : "light"}
            spotlightColor={division.dark ? "rgba(0,113,227,0.35)" : "rgba(0,113,227,0.14)"}
            intensity={0.9}
            className={`hover-lift flex flex-col overflow-hidden rounded-[28px] p-0 ${
              division.dark ? "bg-black text-[#f5f5f7]" : "bg-[#f5f5f7] text-[#1d1d1f]"
            } md:last:col-span-2 xl:last:col-span-1 xl:min-h-[520px]`}
          >
            {/* Photograph first and tall: this section leads with evidence,
                unlike every card-only section above it. */}
            <div className="photo-zoom order-1 overflow-hidden aspect-[16/10] xl:aspect-auto xl:h-[56%] xl:shrink-0">
              <img
                src={responsiveSrc(division.image)}
                srcSet={responsiveSrcSet(division.image)}
                sizes="(min-width: 1280px) 453px, 100vw"
                alt={division.imageAlt}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>

            <div className="order-2 flex flex-1 flex-col p-7 sm:p-9 xl:p-[28px]">
              <h3 className="display-tight text-[26px] font-semibold leading-tight xl:text-[26px]">
                {division.title}
              </h3>
              <p
                className={`mt-3 text-[15px] leading-[1.6] ${
                  division.dark ? "text-[#acacac]" : "text-[#707070]"
                }`}
              >
                {division.summary}
              </p>
              <ul className="mt-4 space-y-2 xl:mt-5 xl:space-y-2.5">
                {division.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-[14px]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0066cc]" aria-hidden="true" />
                    <span className={division.dark ? "text-[#f5f5f7]" : "text-[#1d1d1f]"}>{point}</span>
                  </li>
                ))}
              </ul>
              <a
                href="#products"
                className="btn-press mt-auto inline-flex w-fit items-center gap-1.5 rounded-full bg-[#0071e3] px-5 py-2.5 text-[14px] font-medium text-white hover:bg-[#0077ed] xl:mt-6"
              >
                Explore division
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </SpotlightCard>
        ))}
      </div>
    </section>
  );
}

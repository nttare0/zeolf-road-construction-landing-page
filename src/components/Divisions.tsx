import { ArrowUpRight, Check } from "lucide-react";
import SpotlightCard from "./reactbits/SpotlightCard";
import { divisions } from "../config/zeolfConfig";

/**
 * Apple-style 2-column bento. SpotlightCard provides cursor lighting;
 * cards lift 2px on hover (taste rule 5) with Emil press feedback.
 */
export default function Divisions() {
  return (
    <section id="divisions" className="bg-[#fbfbfd] px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="display-tight max-w-2xl text-[36px] font-semibold leading-[1.08] text-[#1d1d1f] sm:text-[52px]">
          Core Infrastructure Divisions
        </h2>
        <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-[#656565]">
          Three divisions, one engineering standard — from GPS-guided grading to the final wearing surface.
        </p>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
          {divisions.map((division) => (
            <SpotlightCard
              key={division.id}
              id={division.id}
              theme={division.dark ? "dark" : "light"}
              spotlightColor={division.dark ? "rgba(0,113,227,0.35)" : "rgba(0,113,227,0.14)"}
              intensity={0.9}
              className={`hover-lift overflow-hidden rounded-3xl ${division.dark ? "bg-black text-[#f5f5f7]" : "bg-[#f5f5f7] text-[#1d1d1f]"} ${
                division.spanLarge ? "md:col-span-2" : ""
              }`}
            >
              <div className={`grid ${division.spanLarge ? "md:grid-cols-2" : "grid-cols-1"}`}>
                <div className="flex flex-col justify-between p-7 sm:p-10">
                  <div>
                    <h3 className="display-tight text-[26px] font-semibold leading-tight sm:text-[32px]">
                      {division.title}
                    </h3>
                    <p className={`mt-3 text-[15px] leading-relaxed ${division.dark ? "text-[#acacac]" : "text-[#656565]"}`}>
                      {division.summary}
                    </p>
                    <ul className="mt-6 space-y-2.5">
                      {division.points.map((point) => (
                        <li key={point} className="flex items-start gap-2.5 text-[14px]">
                          <Check
                            className={`mt-0.5 h-4 w-4 shrink-0 ${division.dark ? "text-[#0071e3]" : "text-[#0071e3]"}`}
                            aria-hidden="true"
                          />
                          <span className={division.dark ? "text-[#f5f5f7]" : "text-[#1d1d1f]"}>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <a
                    href="#products"
                    className={`btn-press mt-8 inline-flex w-fit items-center gap-1.5 rounded-full px-5 py-2.5 text-[14px] font-medium ${
                      division.dark
                        ? "bg-[#0071e3] text-white hover:bg-[#0077ed]"
                        : "bg-[#1d1d1f] text-white hover:bg-black"
                    }`}
                  >
                    Explore division
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
                <div className="photo-zoom min-h-56 overflow-hidden">
                  <img
                    src={division.image}
                    alt={division.imageAlt}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { projects } from "../config/zeolfConfig";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";

gsap.registerPlugin(ScrollTrigger);

/**
 * Horizontal Apple-style showcase. Desktop: pinned section, track moves
 * horizontally with ease "none" (containerAnimation pattern). Mobile:
 * native snap scroll — no pin, no jank.
 */
export default function Projects({ onQuote }: { onQuote: () => void }) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        const track = trackRef.current;
        if (!track) return;
        const getAmount = () => Math.max(0, track.scrollWidth - window.innerWidth + 48);
        gsap.to(track, {
          x: () => -getAmount(),
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: () => `+=${getAmount()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
      });
      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="overflow-hidden bg-[#fbfbfd] py-16 sm:py-20 md:flex md:min-h-svh md:flex-col md:justify-center md:py-0"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="display-tight max-w-xl text-[36px] font-semibold leading-[1.08] text-[#1d1d1f] sm:text-[52px]">
              Featured Projects
            </h2>
            <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-[#656565]">
              Urban arteries and rural networks — measured in kilometres, built to outlast the traffic.
            </p>
          </div>
          <button
            type="button"
            onClick={onQuote}
            className="btn-press inline-flex w-fit items-center gap-2 rounded-full bg-[#0071e3] px-6 py-3 text-[15px] font-medium text-white hover:bg-[#0077ed]"
          >
            Start your project
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-12 overflow-x-auto pb-4 md:overflow-visible">
        <div
          ref={trackRef}
          className="flex w-max snap-x snap-mandatory gap-5 px-4 sm:px-6 md:snap-none lg:px-[max(1.5rem,calc((100vw-72rem)/2))]"
        >
          {projects.map((project) => (
            <article
              key={project.id}
              className="hover-lift w-[82vw] max-w-md shrink-0 snap-center overflow-hidden rounded-3xl bg-[#f5f5f7] sm:w-[420px]"
            >
              <div className="photo-zoom aspect-[4/3] overflow-hidden">
                <img src={project.image} alt={project.imageAlt} className="h-full w-full object-cover" loading="lazy" />
              </div>
              <div className="p-6 sm:p-7">
                <p className="text-[13px] font-medium text-[#0071e3]">{project.kind}</p>
                <h3 className="display-tight-sm mt-2 text-[22px] font-semibold leading-snug text-[#1d1d1f]">
                  {project.title}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#656565]">{project.summary}</p>
                <dl className="tnum mt-5 grid grid-cols-3 gap-3 border-t border-black/8 pt-4 text-center">
                  <div>
                    <dt className="text-[11px] text-[#acacac]">Length</dt>
                    <dd className="text-[15px] font-semibold text-[#1d1d1f]">{project.length}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#acacac]">Terrain</dt>
                    <dd className="text-[13px] font-semibold text-[#1d1d1f]">{project.terrain}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#acacac]">Status</dt>
                    <dd className="text-[13px] font-semibold text-[#1d1d1f]">{project.completion}</dd>
                  </div>
                </dl>
                <p className="mt-4 flex items-center gap-1.5 text-[13px] text-[#656565]">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  Rwanda &amp; East Africa
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

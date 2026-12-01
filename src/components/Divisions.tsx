import { useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { divisions } from "../config/zeolfConfig";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";

gsap.registerPlugin(ScrollTrigger);

/**
 * Divisions, driven sideways.
 *
 * Structure is the reference's, exactly: a tall section holds a sticky
 * full-width row (`ul`), and each slide is one screen wide (`li`). Scroll drives
 * the row horizontally, so scrolling down feels like travelling across the
 * divisions instead of past them.
 *
 * The travel is the row's own overflow and the height is one screen per slide,
 * so the last slide lands flush with the right edge — no dead scroll at either
 * end. Scrub is what supplies the spring feel: the row eases toward the scroll
 * position rather than snapping to it.
 *
 * Below 1024px, and under reduced motion, the row is a plain vertical stack of
 * full-width slides. The markup is the same either way.
 */
export default function Divisions() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track || prefersReducedMotion()) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const next = Math.round(self.progress * (divisions.length - 1));
              setIndex(Math.min(divisions.length - 1, Math.max(0, next)));
            },
          },
        });

        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
          gsap.set(track, { clearProps: "transform" });
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} id="divisions" className="bg-[#fbfbfd] lg:h-[300vh]">
      {/* Heading keeps the page's measure; the slides below are the wide moment. */}
      <div className="mx-auto max-w-6xl px-4 pb-10 pt-20 sm:px-6 sm:pt-28 lg:pb-8">
        <div className="flex items-end justify-between gap-6">
          <div>
            <h2 className="display-tight max-w-2xl text-[36px] font-semibold leading-[1.08] text-[#1d1d1f] sm:text-[52px]">
              Core Infrastructure Divisions
            </h2>
            <p className="mt-4 max-w-xl text-[17px] leading-[1.6] text-[#656565]">
              Three divisions, one engineering standard — from GPS-guided grading to the final wearing surface.
            </p>
          </div>
          <p className="tnum hidden shrink-0 items-center gap-2 text-[12px] font-medium text-[#86868b] lg:flex">
            <span className="text-[#1d1d1f]">{String(index + 1).padStart(2, "0")}</span>
            <span className="h-px w-6 bg-black/15" />
            {String(divisions.length).padStart(2, "0")}
          </p>
        </div>
      </div>

      <ul
        ref={trackRef}
        className="flex flex-col lg:sticky lg:top-0 lg:h-svh lg:w-max lg:flex-row"
      >
        {divisions.map((division, i) => (
          <li
            key={division.id}
            id={division.id}
            className="relative flex h-[80svh] w-full shrink-0 flex-col justify-end overflow-hidden bg-[#1d1d1f] lg:h-full lg:w-screen"
          >
            <img
              src={division.image}
              alt={division.imageAlt}
              className="absolute inset-0 h-full w-full object-cover"
              loading={i === 0 ? "eager" : "lazy"}
            />

            {/* Scrim: the photograph is evidence, the type has to stay legible. */}
            <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.82)_0%,rgba(0,0,0,0.45)_38%,rgba(0,0,0,0.10)_70%,transparent_100%)]" />

            {/* Slide number, sized like type rather than as a caption. */}
            <span
              aria-hidden="true"
              className="tnum pointer-events-none absolute right-4 top-6 text-[18vw] font-semibold leading-none text-white/10 sm:right-8 lg:right-16 lg:top-10 lg:text-[180px]"
            >
              {String(i + 1).padStart(2, "0")}
            </span>

            <div className="relative mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6 lg:mx-0 lg:px-16 lg:pb-16">
              <h3 className="display-tight max-w-2xl text-[30px] font-semibold leading-[1.05] text-white sm:text-[44px] lg:text-[56px]">
                {division.title}
              </h3>
              <p className="mt-3 max-w-xl text-[15px] leading-[1.55] text-white/80 sm:text-[17px]">
                {division.summary}
              </p>

              <ul className="mt-5 flex flex-col gap-2">
                {division.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-[14px] text-white/85">
                    <Check className="mt-0.5 size-4 shrink-0 text-white" strokeWidth={2.5} />
                    {point}
                  </li>
                ))}
              </ul>

              <a
                href="#products"
                className="btn-press mt-7 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[14px] font-medium text-[#1d1d1f] transition-colors hover:bg-white/90"
              >
                Explore division
                <ArrowRight className="size-4" strokeWidth={2} />
              </a>
            </div>
          </li>
        ))}
      </ul>

      {/* Three small ticks: how far across the divisions we are. */}
      <div className="mx-auto hidden max-w-6xl gap-1.5 px-6 lg:flex lg:pt-6">
        {divisions.map((division, i) => (
          <span
            key={division.id}
            className={`h-[3px] flex-1 rounded-full transition-colors duration-300 ${
              i <= index ? "bg-[#0071e3]" : "bg-black/10"
            }`}
          />
        ))}
      </div>
    </section>
  );
}

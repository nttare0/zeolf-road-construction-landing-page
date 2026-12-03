import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { projects } from "../config/zeolfConfig";
import { useScrollReveal } from "../hooks/useScrollReveal";
import { useHorizontalSection } from "../hooks/useHorizontalSection";
import { useCardPhotoMotion } from "../hooks/useCardPhotoMotion";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";
import { responsiveSrc, responsiveSrcSet } from "../lib/images";
import { cta, iconButton } from "../lib/controls";
import { RollLabel } from "./RollLabel";

gsap.registerPlugin(ScrollTrigger);

/**
 * Featured Projects — horizontal showcase with depth.
 *
 * Desktop: the section pins and the track travels horizontally on scrub. Each
 * photo parallaxes on the cross axis (containerAnimation-triggered, transform
 * only) and each card eases from a slight offset + fade as it enters, so the
 * rail reads as a depth stack rather than a filmstrip. A progress bar tracks
 * scrub position and the arrows step the track natively.
 *
 * Mobile: native snap scroll, no pin, no scrub work.
 */
const PROJECTS_REVEAL = [
  { selector: "#projects .reveal-heading", y: 20 },
  // The cards are NOT listed here. This component already reveals them with its
  // own matchMedia-gated fromTo below, which owns the desktop/mobile split and
  // the trigger point. Registering the same selector twice meant two tweens
  // writing opacity and y on the same element.
];

export default function Projects({ onQuote }: { onQuote: () => void }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [counter, setCounter] = useState(1);
  // Three cards fit the desktop track exactly, so the arrows had nothing to do:
  // they looked live, moved 0px, and the counter never left 01. Only offer the
  // controls when there is somewhere to scroll.
  const [canPage, setCanPage] = useState(false);
  useScrollReveal(PROJECTS_REVEAL);
  useCardPhotoMotion(sectionRef);
  // On a desktop the whole section travels sideways; sticky panel plus a
  // scroll-linked transform, not a pin. See the hook.
  useHorizontalSection(sectionRef);
  const trackRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      // No pin, no horizontal scrub: the showcase scrolls natively like every
      // other section (pinning two other sections plus this one made the page
      // feel stuck). Depth comes from a cheap one-shot reveal plus the CSS
      // hover lift, and the rail tracks native scroll position.
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        gsap.fromTo(
          ".project-card",
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: "power2.out",
            stagger: 0.08,
            scrollTrigger: { trigger: viewportRef.current, start: "top 85%", once: true },
          },
        );
      });

      mm.add("(max-width: 767px)", () => {
        gsap.fromTo(
          ".project-card",
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: "power2.out",
            stagger: 0.06,
            scrollTrigger: { trigger: viewportRef.current, start: "top 88%", once: true },
          },
        );
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  // Rail reflects native horizontal scroll through the track.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const sync = () => {
      const max = viewport.scrollWidth - viewport.clientWidth;
      setCanPage(max > 1);
      // At rest the rail is empty and fills only as far as the track has moved.
      const progress = max > 0 ? viewport.scrollLeft / max : 0;
      gsap.set(railRef.current, { scaleX: progress });
      const card = viewport.querySelector<HTMLElement>(".project-card");
      const step = card ? card.offsetWidth + 20 : viewport.clientWidth;
      setCounter(Math.min(projects.length, Math.max(1, Math.round(viewport.scrollLeft / step) + 1)));
    };
    sync();
    viewport.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      viewport.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  // Native paging for the arrow buttons (works with or without the GSAP pin).
  const step = (direction: -1 | 1) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const card = viewport.querySelector<HTMLElement>(".project-card");
    const delta = card ? card.offsetWidth + 20 : viewport.clientWidth * 0.8;
    viewport.scrollBy({ left: delta * direction, behavior: "smooth" });
  };

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      const viewport = viewportRef.current;
      if (!viewport) return;
      const rect = viewport.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.8 && rect.bottom > 0;
      if (!inView) return;
      step(event.key === "ArrowRight" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="projects"
      data-horizontal="true"
      className="h-section bg-[#ffffff] px-4 py-16 sm:px-6 sm:py-[90px] lg:px-0 lg:py-0"
    >
      <div className="h-panel">
        <div className="h-track">
      {/* First beat: what the section is, and the one action on it. On a desktop
          the three cards are the rest of the track, so `lg:contents` on their
          wrapper makes them items of this row without a second copy of them. */}
      <div className="h-beat mx-auto w-full max-w-6xl" style={{ "--beat-w": "26rem" } as React.CSSProperties}>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between lg:flex-col lg:items-start lg:gap-6">
          <div>
            <h2 className="reveal-heading display-tight max-w-xl text-[36px] font-semibold leading-[1.08] text-[#1d1d1f] sm:text-[52px] lg:text-[40px]">
              Featured projects
            </h2>
            <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-[#707070] lg:mt-3 lg:text-[16px] lg:leading-[1.5]">
              The asphalt on this page has a road behind it. Three of them, photographed on site — the layer, the
              method, and where the work stands today.
            </p>
          </div>

          <div className="mt-6 flex w-full items-center gap-3 lg:mt-8">
            <div className={canPage ? "hidden items-center gap-2 md:flex" : "hidden"}>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous project"
                className={`${iconButton} disabled:opacity-30`}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next project"
                className={`${iconButton} disabled:opacity-30`}
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
              {/* One counter that tracks position, instead of a badge repeated
                  on every card. */}
              <span className="tnum ml-1 text-[13px] tabular-nums text-[#6e6e73]">
                {String(counter).padStart(2, "0")}
                <span className="mx-0.5 text-[#c7c7cc]">/</span>
                {String(projects.length).padStart(2, "0")}
              </span>
            </div>
            <button
              type="button"
              onClick={onQuote}
              className={`${cta} w-fit shrink-0`}
            >
              <RollLabel>Price a supply</RollLabel>
            </button>
          </div>
        </div>

        {/* Rail: tracks how far through the showcase the scrub has travelled.
            Only meaningful when the track can actually move — on desktop all
            three cards are already in view, so an empty bar would imply
            progress that is not there. */}
        <div
          className={`project-rail mt-6 h-[3px] w-full overflow-hidden rounded-full bg-black/8 ${canPage ? "" : "hidden"}`}
          aria-hidden="true"
        >
          <span ref={railRef} className="project-rail-fill" style={{ transform: "scaleX(0)" }} />
        </div>
      </div>

      {/*
        On touch the cards are a horizontal rail, and the second card is visibly
        cut off at the right edge with nothing saying it continues. Two facts
        do the telling: the count beside the label ("01 / 03") and this line of
        instructions, which is only true where the rail actually scrolls.
      */}
      <p className="mt-6 text-[12px] text-[#707070] lg:hidden">Swipe to see all three projects</p>

      <div
        ref={viewportRef}
        // Reachable by keyboard so the rail can be arrow-key scrolled, which is
        // the only way to see cards 2 and 3 without a finger. It is not given a
        // role: it is a scroll container, not a landmark.
        tabIndex={0}
        aria-label="Projects, scroll sideways for more"
        className="mt-8 overflow-x-auto px-4 pb-4 focus-visible:outline-offset-[-2px] [scrollbar-width:none] sm:px-6 h-flat"
      >
        <div
          ref={trackRef}
          className="h-flat mx-auto flex w-max snap-x snap-mandatory gap-5"
        >
          {projects.map((project) => (
            <article
              key={project.id}
              className="project-card hover-lift flex w-[82vw] shrink-0 snap-center flex-col overflow-hidden rounded-[28px] bg-[#f5f5f7] sm:w-[calc((100vw-3rem-2.5rem)/3)] sm:max-w-[400px]" style={{ "--beat-w": "28rem" } as React.CSSProperties}
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <div data-card-photo className="h-full w-full">
                  <img
                    src={responsiveSrc(project.image)}
                    srcSet={responsiveSrcSet(project.image)}
                    sizes="(min-width: 1024px) 373px, (min-width: 768px) 50vw, 82vw"
                    alt={project.imageAlt}
                    className="h-full w-full object-cover transition-transform duration-500 ease-[var(--ease-out)] hover:scale-[1.02]"
                    loading="lazy"
                  />
                </div>
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent"
                  aria-hidden="true"
                />
                {/* The kind of job, set over the photograph. It used to share
                    this row with a round arrow button that did nothing — the
                    card is not a link — so the badge promised a click and
                    delivered none. The label has the frame to itself now. */}
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
                    {project.kind}
                  </p>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6 lg:p-4">
                <h3 className="display-tight-sm text-[22px] font-semibold leading-snug text-[#1d1d1f] lg:text-[19px]">
                  {project.title}
                </h3>
                <p className="mt-2 text-[14px] leading-[1.55] text-[#707070] lg:text-[13px] lg:leading-[1.5]">{project.summary}</p>
                {/* Labels come from the project, not from this file: three
                    facts still line up in three columns, but a hardstand is
                    described by its edge and a formation by its kerb. */}
                <dl className="tnum mt-auto grid grid-cols-3 gap-2 border-t border-black/8 pt-4 text-center lg:gap-1.5 lg:pt-2">
                  {project.stats.map((stat, index) => (
                    <div key={stat.label}>
                      <dt className="text-[11px] text-[#6e6e73]">{stat.label}</dt>
                      <dd
                        className={
                          index === 0
                            ? "text-[15px] font-semibold text-[#1d1d1f]"
                            : "text-[13px] font-semibold text-[#1d1d1f] lg:text-[12px]"
                        }
                      >
                        {stat.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </article>
          ))}
        </div>
      </div>
        </div>
      </div>
    </section>
  );
}

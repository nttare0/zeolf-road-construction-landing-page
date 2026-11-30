import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { projects } from "../config/zeolfConfig";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";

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
export default function Projects({ onQuote }: { onQuote: () => void }) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        gsap.set(railRef.current, { scaleX: 1 });
        return;
      }
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        const track = trackRef.current;
        if (!track) return;
        const getAmount = () => Math.max(0, track.scrollWidth - window.innerWidth + 48);

        const tween = gsap.to(track, {
          x: () => -getAmount(),
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: () => `+=${getAmount()}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              // Progress rail: transform only, no layout thrash.
              gsap.set(railRef.current, { scaleX: Math.max(0.02, self.progress) });
            },
          },
        });

        // Cross-axis parallax: media drifts against the horizontal travel.
        const media = gsap.utils.toArray<HTMLElement>(".project-media");
        gsap.fromTo(
          media,
          { xPercent: -6 },
          {
            xPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: () => `+=${getAmount()}`,
              scrub: true,
            },
          },
        );

        // Entrance: each card settles as it arrives (opacity + translate only).
        gsap.utils.toArray<HTMLElement>(".project-card").forEach((card) => {
          gsap.fromTo(
            card,
            { opacity: 0.4, y: 24 },
            {
              opacity: 1,
              y: 0,
              ease: "power2.out",
              scrollTrigger: {
                trigger: card,
                containerAnimation: tween,
                start: "left 92%",
                end: "left 55%",
                scrub: true,
              },
            },
          );
        });

        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
        };
      });

      mm.add("(max-width: 767px)", () => {
        gsap.utils.toArray<HTMLElement>(".project-card").forEach((card) => {
          gsap.fromTo(
            card,
            { opacity: 0.55, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.6,
              ease: "power2.out",
              scrollTrigger: { trigger: card, start: "top 88%", once: true },
            },
          );
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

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
      className="overflow-hidden bg-[#fbfbfd] py-16 sm:py-20 md:flex md:min-h-svh md:flex-col md:justify-center md:py-0"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-[#0071e3]">Selected work</p>
            <h2 className="display-tight mt-3 max-w-xl text-[36px] font-semibold leading-[1.08] text-[#1d1d1f] sm:text-[52px]">
              Featured Projects
            </h2>
            <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-[#656565]">
              Urban arteries and rural networks — measured in kilometres, built to outlast the traffic.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous project"
              className="btn-press hidden h-10 w-10 items-center justify-center rounded-full border border-black/12 text-[#1d1d1f] hover:border-black/20 hover:bg-[#f5f5f7] md:inline-flex"
            >
              <ArrowUpRight className="h-4 w-4 -rotate-[135deg]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next project"
              className="btn-press hidden h-10 w-10 items-center justify-center rounded-full border border-black/12 text-[#1d1d1f] hover:border-black/20 hover:bg-[#f5f5f7] md:inline-flex"
            >
              <ArrowUpRight className="h-4 w-4 rotate-45" aria-hidden="true" />
            </button>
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

        {/* Rail: tracks how far through the showcase the scrub has travelled */}
        <div className="project-rail mt-8 h-[3px] w-full overflow-hidden rounded-full bg-black/8 md:mt-10" aria-hidden="true">
          <span ref={railRef} style={{ transform: "scaleX(0.02)" }} />
        </div>
      </div>

      <div
        ref={viewportRef}
        className="mt-8 overflow-x-auto pb-4 [scrollbar-width:none] md:overflow-visible [&::-webkit-scrollbar]:hidden"
      >
        <div
          ref={trackRef}
          className="flex w-max snap-x snap-mandatory gap-5 px-4 sm:px-6 md:snap-none lg:px-[max(1.5rem,calc((100vw-72rem)/2))]"
        >
          {projects.map((project, index) => (
            <article
              key={project.id}
              className="project-card hover-lift w-[82vw] max-w-md shrink-0 snap-center overflow-hidden rounded-3xl bg-[#f5f5f7] shadow-[0_18px_40px_-28px_rgba(0,0,0,0.4)] sm:w-[430px]"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <div className="project-media">
                  <img src={project.image} alt={project.imageAlt} className="h-full w-full object-cover" loading="lazy" />
                </div>
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-white/70">
                      {String(index + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
                    </p>
                    <p className="mt-1 text-[13px] font-medium text-white">{project.kind}</p>
                  </div>
                  <span className="btn-press inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/30 backdrop-blur-sm">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-7">
                <h3 className="display-tight-sm text-[22px] font-semibold leading-snug text-[#1d1d1f]">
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

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { projects } from "../config/zeolfConfig";

gsap.registerPlugin(ScrollTrigger);

/** Frames that illustrate the work, interleaved with the named projects. */
const gallery = [
  {
    kind: "Interchange",
    caption: "Grade-separated flyovers",
    image: "/images/interchange-aerial.jpg",
    alt: "Aerial view of a multi-level highway interchange with sweeping flyovers",
  },
  {
    kind: "Urban corridor",
    caption: "Six-lane arterial widening",
    image: "/images/urban-avenue.jpg",
    alt: "Multi-lane urban highway corridor with a bridge crossing",
  },
  {
    kind: "Rural network",
    caption: "All-weather feeder corridors",
    image: "/images/rural-corridor.jpg",
    alt: "Winding rural feeder road through African savanna",
  },
  {
    kind: "Earthworks",
    caption: "GPS-guided formation grading",
    image: "/images/grader.webp",
    alt: "Motor grader precision-grading a road formation",
  },
  {
    kind: "Materials",
    caption: "Hot-mix asphalt production",
    image: "/images/hma-asphalt.webp",
    alt: "Close-up of fresh hot-mix asphalt aggregate texture",
  },
  {
    kind: "Drainage",
    caption: "Precast culverts and U-drains",
    image: "/images/precast-culverts.jpg",
    alt: "Stacked precast concrete box culverts",
  },
  {
    kind: "Highway",
    caption: "Multi-lane urban interchange",
    image: "/images/urban-highway.jpg",
    alt: "Aerial view of a multi-lane urban highway interchange",
  },
  {
    kind: "Finishing",
    caption: "Thermoplastic lane marking",
    image: "/images/road-marking.jpg",
    alt: "Road line marking machine painting highway lines",
  },
];

/** Two frames per panel — the panels are what travel and straighten. */
const panels = Array.from({ length: Math.ceil(gallery.length / 2) }, (_, index) =>
  gallery.slice(index * 2, index * 2 + 2),
);

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Featured Projects — a horizontal gallery that travels on native scroll.
 *
 * One pinned section, one scrubbed timeline: the track translates on X and the
 * panels right themselves out of a tilt as the gallery reaches centre. Both are
 * composite-only properties (animation-performance: transform and opacity, and
 * nothing in the layout tier). The travel distance is measured from the track's
 * real overflow instead of assumed viewport multiples, and the trigger is
 * invalidated on refresh, so the pin and the track can never drift apart.
 *
 * Below 1024px — and for reduced-motion users — none of that runs: the same
 * markup is a plain snap-scrolling gallery, no pin, no scrub.
 */
export default function Projects({ onQuote }: { onQuote: () => void }) {
  const sectionRef = useRef<HTMLElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const galleryEl = galleryRef.current;
      const track = trackRef.current;
      if (!galleryEl || !track) return;

      const panelsEls = gsap.utils.toArray<HTMLElement>("[data-panel]", track);
      const frames = gsap.utils.toArray<HTMLElement>("[data-frame]", track);
      const total = gallery.length;

      // Distance the track travels: its own overflow, measured on refresh.
      const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth);

      const paint = (ratio: number) => {
        if (progressRef.current) {
          progressRef.current.style.transform = `scaleX(${0.02 + ratio * 0.98})`;
        }
        if (counterRef.current) {
          counterRef.current.textContent = `${pad(Math.min(total, Math.floor(ratio * total) + 1))} / ${pad(total)}`;
        }
      };
      paint(0);

      const mm = gsap.matchMedia();

      // Only pin when there's a mouse-sized viewport and motion is welcome.
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.set(track, { transformPerspective: 1800 });
        // Depth only — no opacity fade, so approaching frames never look washed out.
        gsap.set(panelsEls, { rotateY: 22, x: 70 });

        const state = { ratio: 0 };

        // A single timeline means a single ScrollTrigger and a single pin —
        // the track position, the panels and the counter all read the same
        // clock, so they cannot desynchronise.
        const tl = gsap.timeline({
          defaults: { ease: "none", duration: 1 },
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: () => `+=${getDistance()}`,
            pin: true,
            scrub: 0.5,
            invalidateOnRefresh: true,
            onRefresh: () => paint(state.ratio),
          },
        });

        // The unfold is spread across every frame and sized to finish exactly
        // when the track does (last start + duration = 1), otherwise the pin
        // would hold still for a dead stretch at the end.
        tl.to(state, { ratio: 1, onUpdate: () => paint(state.ratio) }, 0)
          .to(track, { x: () => -getDistance() }, 0)
          .to(frames, { rotateY: 0, x: 0, duration: 0.45, stagger: { each: 0.075 } }, 0);

        return () => {
          tl.scrollTrigger?.kill();
          tl.kill();
          gsap.set([...panelsEls, ...frames], { clearProps: "all" });
          gsap.set(track, { clearProps: "all" });
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  // Under 1024px the gallery is a native scroll container: keep the rail and
  // counter honest there too, and let the arrow keys page it.
  useEffect(() => {
    const viewport = galleryRef.current;
    if (!viewport) return;

    // The desktop pin owns the rail; everything else reads native scroll.
    const pinnedHere = () =>
      window.innerWidth >= 1024 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sync = () => {
      if (pinnedHere()) return;
      const max = viewport.scrollWidth - viewport.clientWidth;
      const ratio = max > 0 ? viewport.scrollLeft / max : 0;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${0.02 + ratio * 0.98})`;
      }
      if (counterRef.current) {
        const current = Math.min(gallery.length, Math.floor(ratio * (gallery.length - 1)) + 1);
        counterRef.current.textContent = `${pad(current)} / ${pad(gallery.length)}`;
      }
    };

    const onKey = (event: KeyboardEvent) => {
      if (pinnedHere()) return;
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      const rect = viewport.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.8 || rect.bottom < 0) return;
      const step = viewport.clientWidth * 0.8;
      event.preventDefault();
      viewport.scrollBy({ left: event.key === "ArrowRight" ? step : -step, behavior: "smooth" });
    };

    sync();
    viewport.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    window.addEventListener("keydown", onKey);
    return () => {
      viewport.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="bg-[#fbfbfd] pt-16 sm:pt-24 lg:flex lg:h-svh lg:flex-col lg:justify-center lg:overflow-hidden lg:pt-0"
    >
      <div className="mx-auto w-full max-w-6xl shrink-0 px-4 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-[#0071e3]">Selected work</p>
            <h2 className="display-tight mt-3 max-w-xl text-[36px] font-semibold leading-[1.08] text-[#1d1d1f] sm:text-[52px] lg:text-[44px]">
              Featured Projects
            </h2>
            <p className="mt-3 hidden max-w-lg text-[15px] leading-relaxed text-[#656565] lg:block">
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

        <dl className="mt-8 hidden gap-x-8 border-t border-black/8 pt-5 sm:grid sm:grid-cols-3 lg:mt-6">
          {projects.map((project) => (
            <div key={project.id} className="flex flex-col gap-1">
              <dt className="text-[14px] font-medium leading-snug text-[#1d1d1f]">{project.title}</dt>
              <dd className="tnum flex items-center gap-2 text-[12px] text-[#86868b]">
                <span>{project.length}</span>
                <span className="h-1 w-1 rounded-full bg-black/20" aria-hidden="true" />
                <span>{project.completion}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* The gallery. Pinned + scrubbed on desktop; snap-scrolled everywhere else. */}
      <div ref={galleryRef} className="project-gallery mt-8 lg:mt-6 lg:min-h-0 lg:flex-1">
        <div
          ref={trackRef}
          className="flex w-max items-center gap-5 pl-4 pr-[82vw] sm:gap-6 sm:pl-6 sm:pr-[60vw] lg:h-full lg:items-stretch lg:gap-8 lg:pl-[max(1.5rem,calc((100vw-72rem)/2))] lg:pr-[24vw]"
        >
          {panels.map((pair, panelIndex) => (
            <div
              key={panelIndex}
              data-panel
              className="contents sm:grid sm:shrink-0 sm:grid-cols-2 sm:gap-6 lg:h-full lg:gap-8"
            >
              {pair.map((frame) => (
                <figure
                  key={frame.kind}
                  data-frame
                  className="group relative w-[82vw] shrink-0 snap-center overflow-hidden rounded-2xl bg-[#f5f5f7] sm:w-[clamp(230px,25vw,360px)] lg:h-full lg:w-[clamp(260px,26vw,420px)]"
                >
                  <img
                    src={frame.image}
                    alt={frame.alt}
                    className="aspect-[4/5] h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.03] lg:aspect-auto"
                    loading="lazy"
                  />
                  <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/65 via-black/10 to-transparent p-4">
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-white/70">{frame.kind}</p>
                      <p className="mt-1 text-[13px] font-medium text-white">{frame.caption}</p>
                    </div>
                    <span className="tnum text-[10px] font-medium text-white/60">
                      {pad(gallery.indexOf(frame) + 1)}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Rail + counter read the same scroll position as the track. */}
      <div className="mx-auto w-full max-w-6xl shrink-0 px-4 pb-16 sm:px-6 sm:pb-24 lg:pb-8">
        <div className="flex items-center gap-4">
          <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-black/8" aria-hidden="true">
            <span
              ref={progressRef}
              className="block h-full w-full origin-left bg-[#0071e3]"
              style={{ transform: "scaleX(0.02)" }}
            />
          </div>
          <span ref={counterRef} className="tnum text-[12px] text-[#86868b]">
            {pad(1)} / {pad(gallery.length)}
          </span>
        </div>
        <p className="mt-5 flex items-center gap-1.5 text-[13px] text-[#656565]">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          Rwanda &amp; East Africa
        </p>
      </div>
    </section>
  );
}

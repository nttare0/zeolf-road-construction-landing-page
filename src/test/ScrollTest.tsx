import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { divisions, products } from "../config/zeolfConfig";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";

gsap.registerPlugin(ScrollTrigger);

/**
 * /test — sticky-hijack experiment.
 *
 * Mechanics copied from the reference: a tall section with a sticky, full-height
 * stage, and the stage's content driven sideways by scroll instead of being
 * pinned by ScrollTrigger. Sticky does the holding; a single scrubbed tween does
 * the lateral movement. No pin, so nothing is torn down or rebuilt mid-scroll.
 *
 * 1. Divisions: the three panels travel horizontally.
 * 2. Products: shares the same stage, so the handover is continuous — the
 *    divisions slide out and the product row slides in, one after the other.
 *
 * Under 1024px and for reduced motion this degrades to an ordinary vertical
 * list, because a horizontal hijack on a phone is a trap, not a feature.
 */
export default function ScrollTest() {
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  const panels = [
    ...divisions.map((d) => ({ id: d.id, title: d.title, summary: d.summary, image: d.image, kind: "Division" })),
    { id: "products", title: "Zeolf Road Construction Products", summary: "Asphalt mixes, bitumen, aggregates and precast drainage — graded, tested and delivered in bulk.", image: products[0].image, kind: "Products" },
    ...products.map((p) => ({ id: p.id, title: p.name, summary: p.summary, image: p.image, kind: "Product" })),
  ];

  useEffect(() => {
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!stage || !track) return;
    if (prefersReducedMotion()) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      // Distance is the track's own overflow, measured on refresh so a reflow
      // can never leave the sticky stage and the track out of step.
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: () => `+=${distance()}`,
          scrub: 0.4,
          invalidateOnRefresh: true,
          onUpdate: (self) => setProgress(self.progress),
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(track, { clearProps: "transform" });
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <main className="bg-[#fbfbfd]">
      {/* Intro, in the spirit of the reference's first sticky panel */}
      <section className="grid h-svh place-content-center px-6 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#86868b]">Scroll test</p>
        <h1 className="display-tight mx-auto mt-4 max-w-3xl text-[40px] font-semibold leading-[1] text-[#1d1d1f] sm:text-[64px]">
          Scroll down. Divisions go sideways, then products take over.
        </h1>
        <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-[#656565]">
          Desktop only. Below 1024px, and with reduced motion, this is a normal vertical page.
        </p>
      </section>

      {/* The stage: tall section, sticky full-height viewport inside it */}
      <section
        ref={stageRef}
        className="relative h-[520vh] lg:h-[560vh]"
        aria-label="Divisions and products, horizontal"
      >
        <div className="lg:sticky lg:top-0 lg:h-svh lg:overflow-hidden">
          <div className="flex flex-col gap-6 px-4 py-16 lg:h-full lg:flex-row lg:items-stretch lg:gap-8 lg:px-0 lg:py-10">
            <div
              ref={trackRef}
              className="flex flex-col gap-6 lg:w-max lg:flex-row lg:items-stretch lg:gap-8 lg:pl-[max(1.5rem,calc((100vw-72rem)/2))] lg:pr-[20vw]"
            >
              {panels.map((panel, index) => (
                <article
                  key={panel.id}
                  className="flex shrink-0 flex-col overflow-hidden rounded-[20px] bg-[#f5f5f7] lg:h-full lg:w-[clamp(320px,34vw,520px)]"
                >
                  <div className="aspect-[16/10] shrink-0 overflow-hidden lg:aspect-auto lg:h-[58%]">
                    <img src={panel.image} alt="" className="h-full w-full object-cover" loading="lazy" />
                  </div>
                  <div className="flex flex-1 flex-col p-6 lg:p-7">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#0071e3]">
                        {panel.kind}
                      </span>
                      <span className="tnum text-[11px] text-[#86868b]">
                        {String(index + 1).padStart(2, "0")} / {String(panels.length).padStart(2, "0")}
                      </span>
                    </div>
                    <h2 className="display-tight-sm mt-2 text-[22px] font-semibold leading-snug text-[#1d1d1f]">
                      {panel.title}
                    </h2>
                    <p className="mt-2 line-clamp-4 text-[14px] leading-[1.55] text-[#656565]">{panel.summary}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* progress: the honest readout of how far through the stage we are */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden px-[max(1.5rem,calc((100vw-72rem)/2))] pb-6 lg:block">
            <div className="h-[3px] w-full overflow-hidden rounded-full bg-black/10">
              <span
                className="block h-full origin-left rounded-full bg-[#0071e3]"
                style={{ transform: `scaleX(${Math.max(0.02, progress)})` }}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="grid h-[70svh] place-content-center px-6 text-center">
        <h2 className="display-tight max-w-2xl text-[32px] font-semibold leading-tight text-[#1d1d1f] sm:text-[44px]">
          That was the handover.
        </h2>
        <p className="mt-4 text-[15px] text-[#656565]">Sticky holds the stage. One scrubbed tween moves the track.</p>
      </section>
    </main>
  );
}

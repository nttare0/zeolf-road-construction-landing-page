import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Layers } from "lucide-react";
import { roadLayers } from "../config/zeolfConfig";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";
import { useScrollReveal } from "../hooks/useScrollReveal";
import { useHorizontalSection } from "../hooks/useHorizontalSection";

gsap.registerPlugin(ScrollTrigger);

type Mode = "urban" | "rural";

/**
 * "Anatomy of a Zeolf Road" — a pavement core sample, not a bar chart.
 *
 * The bands are drawn to scale: band height is proportional to the layer's
 * real thickness in mm, on one shared mm-to-pixel factor across the whole
 * stack, normalised so the total stack height is fixed. Scaling from the
 * deepest single layer instead made the sample 719px tall. An earlier version used `sqrt(thickness)` with a 34px floor, which
 * made 50 mm and 200 mm look almost the same — a diagram for an engineering
 * firm that misrepresents its own numbers. Layers with no thickness of their
 * own (prime coat, subgrade) are rendered as hatched interfaces instead of
 * being given fake bands.
 *
 * The only scroll-driven motion is one reveal per layer: each row's opacity,
 * transform and label colour changes once, when the row crosses the middle of
 * the viewport. No pin, no scrub, no per-frame work. In the base state every
 * layer is legible, so with JS or reduced motion the diagram is complete.
 *
 * Clicking a row pins that layer; clicking it again returns the stack to
 * following the scroll position.
 */
const ANATOMY_REVEAL = [
  { selector: "#anatomy .reveal-heading", y: 20 },
  { selector: "#anatomy .anatomy-step", y: 14, stagger: 0.04 },
];

export default function RoadAnatomy() {
  const [mode, setMode] = useState<Mode>("urban");
  const sectionRef = useRef<HTMLElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const data = roadLayers[mode];
  const reduced = prefersReducedMotion();

  const [picked, setPicked] = useState<number | null>(null);
  /**
   * The band the scroll-driven scan line is currently cutting. The readout and
   * the layer list follow it, so the core sample is being *logged* as the page
   * scrolls rather than sitting there while a label happens to be highlighted.
   * Picking a layer outranks the scan until it is clicked again.
   */
  const [scanned, setScanned] = useState(0);
  const scanRef = useRef<HTMLSpanElement>(null);
  // The scan is created once per mode; it reads the pin through a ref so a
  // click does not have to tear the trigger down and rebuild it.
  const pickedRef = useRef<number | null>(null);
  useScrollReveal(ANATOMY_REVEAL);
  // The whole section travels sideways on a desktop.
  useHorizontalSection(sectionRef);

  /**
   * Where the panel pins and the track travels, the sample no longer moves
   * through the viewport — it is pinned a screen tall — so a trigger watching
   * the sample's own position would sit at a fixed progress. There the scan is
   * driven by the section travelling instead: the line sweeps the core as the
   * reader moves through it, the same reading of the same diagram, driven by
   * the scroll that is actually happening.
   */
  // One mm-to-pixel factor for the whole stack, so the drawing is to scale and
  // the total height stays inside the column it shares with the layer list.
  const bound = data.layers.reduce((sum, layer) => sum + layer.thickness, 0);
  const STACK_HEIGHT = 286;
  const scale = STACK_HEIGHT / Math.max(bound, 1);
  const active = picked ?? scanned;
  const resting = data.layers[active] ?? data.layers[0];

  /**
   * The one scroll-driven animation on the page that is doing work rather than
   * decorating: a scan line travels the core sample as the section moves
   * through the viewport, and the readout reports the band it is cutting.
   *
   * Why this and not something louder. Everything else here is already a reveal
   * — the sections fade up once, the projects rail tracks native scroll, the
   * hero headline reacts to the pointer. A second fade would be noise. What a
   * pavement core sample actually does is get logged top to bottom, and the
   * numbers to drive that are already on screen: band height is proportional to
   * real millimetres, so the line's position is a depth in the design.
   *
   * It is scrubbed straight off scroll position rather than through a tween:
   * Lenis is already smoothing the scroll, so a second easing layer would lag
   * behind the finger. No pin, no per-frame React render — the line is one
   * transform written directly, and state only changes when the band does.
   *
   * Reduced motion, or no JS at all, leaves the static diagram: the line is
   * `display:none` under the media query and the readout sits on the first
   * layer, exactly as before.
   */
  useGSAP(
    () => {
      if (reduced) return;

      const stack = stackRef.current;
      const scan = scanRef.current;
      const section = sectionRef.current;
      if (!stack || !scan || !section) return;

      const bands = gsap.utils.toArray<HTMLElement>(".anatomy-layer", stack);
      if (!bands.length) return;

      let lastBand = -1;
      const place = (progress: number) => {
        // A pinned layer takes the line with it: the reader has said "this one",
        // and leaving the line somewhere else on the sample would argue with the
        // readout beside it.
        const pinned = pickedRef.current;
        const pinnedBand = pinned === null ? null : bands[pinned];
        const y = pinnedBand
          ? pinnedBand.offsetTop + pinnedBand.offsetHeight / 2
          : // -1px so the line never sits on the last pixel and reports the
            // layer below it once the sample is fully logged.
            progress * Math.max(stack.offsetHeight - 1, 0);
        gsap.set(scan, { y });

        const index = bands.findIndex((band) => y < band.offsetTop + band.offsetHeight);
        const band = index === -1 ? bands.length - 1 : index;
        if (band !== lastBand) {
          lastBand = band;
          setScanned(band);
        }
      };

      const travel = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
      let trigger: ScrollTrigger | null = null;

      const build = () => {
        trigger?.kill();
        trigger = ScrollTrigger.create({
          // Standing still: the line starts as the sample's top edge comes into
          // the lower third of the screen and finishes before the section
          // leaves, so the readout has settled by the time anyone is reading the
          // list beside it. Travelling: the sample is pinned a screen tall, so
          // the section's own length is the only distance there is to measure,
          // and the line sweeps the core over the span the track travels.
          trigger: travel.matches ? section : stack,
          start: travel.matches ? "top top" : "top 85%",
          end: travel.matches ? "bottom bottom" : "bottom 45%",
          onUpdate: (self) => place(self.progress),
          onRefresh: (self) => place(self.progress),
        });
        place(trigger.progress);
      };

      build();
      travel.addEventListener("change", build);

      return () => {
        travel.removeEventListener("change", build);
        trigger?.kill();
      };
    },
    { scope: sectionRef, dependencies: [mode, reduced] },
  );

  const scrollToLayer = (index: number) => {
    setPicked((current) => (current === index ? null : index));
  };

  /**
   * Pin changes move the line, but they must not rebuild the trigger: recreating
   * a ScrollTrigger mid-scroll is exactly the failure that made an earlier
   * pinned layout feel stuck. The ref carries the pin into the existing trigger
   * and one refresh re-places the line on it.
   */
  useEffect(() => {
    pickedRef.current = picked;
    ScrollTrigger.refresh();
  }, [picked]);

  return (
    <section
      ref={sectionRef}
      id="anatomy"
      data-horizontal="true"
      className="h-section bg-[#f5f5f7] px-4 py-16 sm:px-6 sm:py-[90px] lg:px-0 lg:py-0"
    >
      <div className="h-panel">
        <div className="h-track">
        {/* First beat: what the section is, the pavement switch, and the depth
            note. The diagram and the list are the rest of the track. */}
        <div className="h-beat mx-auto w-full max-w-6xl" style={{ "--beat-w": "26rem" } as React.CSSProperties}>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between lg:flex-col lg:items-start lg:gap-6">
          <div>
            <h2 className="reveal-heading display-tight max-w-xl text-[36px] font-semibold leading-[1.08] text-[#1d1d1f] sm:text-[52px] xl:mt-2 xl:text-[40px]">
              Where the asphalt ends up
            </h2>
            <p className="mt-4 max-w-lg text-[17px] leading-[1.6] text-[#707070] xl:mt-3 xl:text-[16px] xl:leading-[1.5]">
              The two pavements Zeolf builds, drawn to scale from wearing surface down to formation — and the line on
              this page that goes into each layer.
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 sm:items-end">
            <div className="flex w-fit rounded-full bg-white p-1" role="tablist" aria-label="Road cross-section">
              {(["urban", "rural"] as Mode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => setMode(m)}
                  className={`btn-press inline-flex min-h-[44px] items-center rounded-full px-5 text-[14px] font-medium ${
                    mode === m ? "bg-[#1d1d1f] text-white" : "text-[#707070] hover:text-[#1d1d1f]"
                  }`}
                >
                  {m === "urban" ? "Urban Highway" : "Rural Feeder"}
                </button>
              ))}
            </div>
            <p className="tnum text-[12px] text-[#6e6e73]">
              {bound} mm bound layers · {data.designLife}
            </p>
          </div>
        </div>

        </div>

        <div className="h-flat mt-10 grid grid-cols-1 gap-5 sm:gap-8">
          {/* Core sample — thickness in px is proportional to mm in the design */}
          <div className="h-beat relative" style={{ "--beat-w": "30rem" } as React.CSSProperties}>
            <div className="relative overflow-hidden rounded-[28px] bg-[#1d1d1f] p-5 sm:p-6 xl:p-5">
              <div className="mb-4 flex items-center justify-between xl:mb-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#acacac]">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  Core sample
                </span>
                <span className="tnum text-[11px] text-[#a1a1a6]">{data.title}</span>
              </div>

              <div ref={stackRef} className="relative flex flex-col overflow-hidden rounded-xl ring-1 ring-white/10">
                {/* The scan line. One transform, no layout work; hidden under
                    prefers-reduced-motion by the stylesheet. */}
                <span
                  ref={scanRef}
                  aria-hidden="true"
                  className="strata-scan pointer-events-none absolute inset-x-0 top-0 z-10 h-px"
                />
                {data.layers.map((layer, i) => {
                  const bare = layer.thickness === 0;
                  return (
                    <div
                      key={layer.name}
                      className={`anatomy-layer strata strata-${layer.texture} relative flex items-center justify-between gap-2 px-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] ${
                        i === 0 ? "rounded-t-xl" : ""
                      } ${i === data.layers.length - 1 ? "rounded-b-xl" : ""}`}
                      style={{
                        // Height is proportional to real millimetres, on one
                        // shared factor. Zero-thickness layers are interfaces,
                        // drawn as hairlines rather than invented bands.
                        height: bare ? 14 : Math.max(18, Math.round(layer.thickness * scale)),
                        borderTop: i === 0 ? "none" : "1px solid rgba(255,255,255,0.14)",
                        backgroundImage: bare
                          ? "repeating-linear-gradient(45deg, rgba(255,255,255,0.16) 0 1px, transparent 1px 7px)"
                          : undefined,
                      }}
                    >
                      <span
                        className={`truncate text-[11px] font-medium ${
                          bare ? "text-white/45 italic" : "text-white/90"
                        } tracking-[0.01em]`}
                      >
                        {layer.name}
                      </span>
                      <span
                        className={`tnum shrink-0 text-[11px] tabular-nums ${
                          bare ? "text-white/35" : "text-white/60"
                        }`}
                      >
                        {bare ? "—" : `${layer.thickness} mm`}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/*
                Three labels across 328px of phone width cannot fit on one line:
                measured at 360px, "Formation" ended 43px outside the panel and
                was clipped by the card's overflow-hidden. Below sm it wraps to
                two rows instead of pretending it fits.
              */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10px] uppercase tracking-[0.1em] text-[#a1a1a6] sm:flex-nowrap xl:text-[9px] xl:tracking-[0.06em]">
                <span className="whitespace-nowrap">Finished level · 0 mm</span>
                <span className="flex items-center gap-1.5 whitespace-nowrap normal-case tracking-normal">
                  <span
                    className="inline-block h-2.5 w-4 rounded-[2px] border border-black/10"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(45deg, rgba(0,0,0,0.28) 0 1px, transparent 1px 6px)",
                    }}
                    aria-hidden="true"
                  />
                  interface, no thickness
                </span>
                <span className="whitespace-nowrap">Formation</span>
              </div>
            </div>

          </div>

          {/* Live readout for the layer the scan line is cutting. Its own beat:
              it is the answer to the diagram, and on a desktop the two are
              separated by the width of the screen rather than stacked. */}
          <div className="h-beat" style={{ "--beat-w": "20rem" } as React.CSSProperties}>
            <div className="rounded-[28px] border border-black/8 bg-white p-4 sm:p-5">
              <div className="flex items-baseline gap-2">
                <span className="tnum text-[12px] font-semibold text-[#0066cc]">
                  {String(active + 1).padStart(2, "0")}
                </span>
                <h3 className="display-tight-sm text-[16px] font-semibold text-[#1d1d1f] xl:text-[15px]">{resting.material}</h3>
              </div>
              <p className="mt-1.5 text-[13px] leading-[1.55] text-[#707070] xl:text-[12px] xl:leading-[1.45]">{resting.purpose}</p>
            </div>
          </div>

          <ol className="h-beat flex flex-col justify-center gap-2.5" style={{ "--beat-w": "34rem" } as React.CSSProperties}>
            {data.layers.map((layer, i) => (
              <li
                key={layer.name}
                className={`anatomy-step rounded-2xl border-l-[3px] px-5 py-4 transition-colors xl:px-4 xl:py-2 ${
                  active === i ? "border-[#0071e3] bg-white" : "border-transparent bg-white/60 hover:bg-white/80"
                }`}
              >
                <button
                  type="button"
                  onClick={() => scrollToLayer(i)}
                  aria-pressed={picked === i}
                  className="w-full py-0.5 text-left"
                >
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="anatomy-step-title display-tight-sm text-[17px] font-semibold text-[#6e6e73] xl:text-[15px]">
                    <span className="anatomy-step-num tnum mr-2 text-[13px] font-medium text-[#6e6e73]">
                      0{i + 1}
                    </span>
                    {layer.name}
                  </h3>
                  <span className="tnum shrink-0 text-[12px] text-[#6e6e73]">
                    {layer.thickness > 0 ? `${layer.thickness} mm` : "in situ"}
                  </span>
                </div>
                  <p className="anatomy-step-spec tnum mt-1 text-[14px] leading-tight text-[#6e6e73] xl:mt-0.5 xl:text-[13px]">{layer.spec}</p>
                </button>
              </li>
            ))}
            <li className="mt-2 flex items-center gap-2 px-1 text-[13px] text-[#707070]">
              <ArrowRight className="h-3.5 w-3.5 text-[#0066cc]" aria-hidden="true" />
              Total bound pavement depth {bound} mm · {data.designLife}
            </li>
          </ol>
        </div>
        </div>
      </div>
    </section>
  );
}

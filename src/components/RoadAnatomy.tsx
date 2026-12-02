import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Layers } from "lucide-react";
import { roadLayers } from "../config/zeolfConfig";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";
import { useScrollReveal } from "../hooks/useScrollReveal";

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
  useScrollReveal(ANATOMY_REVEAL);

  // One mm-to-pixel factor for the whole stack, so the drawing is to scale and
  // the total height stays inside the column it shares with the layer list.
  const bound = data.layers.reduce((sum, layer) => sum + layer.thickness, 0);
  const STACK_HEIGHT = 286;
  const scale = STACK_HEIGHT / Math.max(bound, 1);
  const resting = data.layers[picked ?? 0];

  useGSAP(
    () => {
      if (reduced) return;

      const layers = gsap.utils.toArray<HTMLElement>(".anatomy-layer");
      const steps = gsap.utils.toArray<HTMLElement>(".anatomy-step");

      // Base state is the finished state: everything visible and readable.
      // `from` only describes where the reveal starts, so if this never runs
      // the diagram is still correct.
      const reveals = layers.map((layer, i) =>
        gsap.fromTo(
          layer,
          { opacity: 0.45, y: 8 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: "power2.out",
            scrollTrigger: { trigger: steps[i] ?? layer, start: "top 88%", once: true },
          },
        ),
      );

      return () => reveals.forEach((tween) => tween.scrollTrigger?.kill());
    },
    { scope: sectionRef, dependencies: [mode, reduced] },
  );

  const scrollToLayer = (index: number) => {
    setPicked((current) => (current === index ? null : index));
  };

  return (
    <section
      ref={sectionRef}
      id="anatomy"
      className="bg-surface px-4 py-16 sm:px-6 sm:py-[90px] xl:py-8"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[14px] font-medium uppercase tracking-[0.08em] text-accent">Where it goes</p>
            <h2 className="reveal-heading display-tight mt-3 max-w-xl text-[36px] font-semibold leading-[1.08] text-ink sm:text-[52px] xl:mt-2 xl:text-[40px]">
              Where the asphalt ends up
            </h2>
            <p className="mt-4 max-w-lg text-[17px] leading-[1.6] text-quiet xl:mt-3 xl:text-[16px] xl:leading-[1.5]">
              The two pavements Zeolf builds, drawn to scale from wearing surface down to formation — and the line on
              this page that goes into each layer.
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 sm:items-end">
            <div className="flex w-fit rounded-full bg-card p-1" role="tablist" aria-label="Road cross-section">
              {(["urban", "rural"] as Mode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => setMode(m)}
                  className={`btn-press inline-flex min-h-[44px] items-center rounded-full px-5 text-[14px] font-medium ${
                    mode === m ? "bg-ink text-white" : "text-quiet hover:text-ink"
                  }`}
                >
                  {m === "urban" ? "Urban Highway" : "Rural Feeder"}
                </button>
              ))}
            </div>
            {/* The depth summary lives once, under the plate. */}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:gap-8 lg:mt-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:items-center xl:mx-auto xl:mt-4 xl:w-full xl:max-w-[52rem] xl:gap-6">
          {/* Core sample — thickness in px is proportional to mm in the design */}
          <div className="relative">
            <div className="relative overflow-hidden rounded-[28px] bg-ink p-5 sm:p-6 xl:p-5">
              <div className="mb-4 flex items-center justify-between xl:mb-3">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-medium uppercase tracking-[0.08em] text-white/80">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  Core sample
                </span>
                <span className="tnum text-[12px] text-white/75">{data.title}</span>
              </div>

              <div ref={stackRef} className="relative flex flex-col gap-1.5">
                {data.layers.map((layer, i) => {
                  const bare = layer.thickness === 0;
                  return (
                    /* Label rows, not labels painted on the bands. Each band and
                       its name share one row, so the name can never be clipped by
                       a band edge or lost in its own texture (FIXES.md §8). */
                    <div
                      key={layer.name}
                      className="grid grid-cols-[minmax(0,1fr)_170px] items-center gap-3"
                      style={{ height: bare ? 18 : Math.max(26, Math.round(layer.thickness * scale)) }}
                    >
                      <div
                        className={`strata strata-${layer.texture} h-full rounded-[3px] ring-1 ring-white/15 ${
                          i === 0 ? "rounded-t-none" : ""
                        }`}
                        style={{
                          backgroundImage: bare
                            ? "repeating-linear-gradient(45deg, rgba(255,255,255,0.22) 0 1px, transparent 1px 7px)"
                            : undefined,
                        }}
                      />
                      <div className="flex min-w-0 items-baseline gap-3 pl-1">
                        <span
                          className={`whitespace-nowrap text-[12px] font-medium ${
                            bare ? "italic text-white/75" : "text-white/90"
                          }`}
                        >
                          {layer.name}
                        </span>
                        <span
                          className={`tnum w-[52px] shrink-0 text-right text-[12px] tabular-nums ${
                            bare ? "text-white/70" : "text-white/80"
                          }`}
                        >
                          {bare ? "in situ" : `${layer.thickness} mm`}
                        </span>
                      </div>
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
              <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] uppercase tracking-[0.08em] text-white/75">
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

              </div>
            </div>

            {/* A caption for the layer under the scan line. It used to be a
                third numbered card, which gave the section three competing
                numbering systems for one set of layers (FIXES.md §8). */}
            <p className="mt-4 max-w-[46ch] text-[14px] leading-[1.55] text-quiet">
              <span className="font-semibold text-ink">{resting.material}</span>
              {" · "}
              {resting.purpose}
            </p>
          </div>

          <ol className="flex flex-col justify-center gap-2.5 xl:gap-1.5">
            {data.layers.map((layer, i) => (
              <li
                key={layer.name}
                className={`anatomy-step rounded-2xl border-l-[3px] px-5 py-4 transition-colors xl:px-4 xl:py-2 ${
                  picked === i ? "border-accent bg-card" : "border-transparent bg-card/60 hover:bg-card/80"
                }`}
              >
                <button
                  type="button"
                  onClick={() => scrollToLayer(i)}
                  aria-pressed={picked === i}
                  className="w-full py-0.5 text-left"
                >
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="anatomy-step-title display-tight-sm text-[17px] font-semibold text-quiet xl:text-[16px]">
                    <span className="anatomy-step-num tnum mr-2 text-[14px] font-medium text-quiet">
                      0{i + 1}
                    </span>
                    {layer.name}
                  </h3>
                  <span className="tnum shrink-0 text-[12px] text-quiet">
                    {layer.thickness > 0 ? `${layer.thickness} mm` : "in situ"}
                  </span>
                </div>
                  <p className="anatomy-step-spec tnum mt-1 text-[14px] leading-tight text-quiet xl:mt-0.5 xl:text-[14px]">{layer.spec}</p>
                </button>
              </li>
            ))}
            <li className="mt-2 flex items-center gap-2 px-1 text-[14px] text-quiet">
              <ArrowRight className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              Total bound pavement depth {bound} mm · {data.designLife}
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}

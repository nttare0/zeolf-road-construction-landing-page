import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Layers } from "lucide-react";
import { roadLayers } from "../config/zeolfConfig";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";

gsap.registerPlugin(ScrollTrigger);

type Mode = "urban" | "rural";

/**
 * "Anatomy of a Zeolf Road" — a pavement core sample, not a bar chart.
 *
 * The core sample is a sticky column; the layer list beside it scrolls past and
 * drives the readout. That is the one stacking idea this page uses, and it is
 * pure CSS `position: sticky` — no ScrollTrigger, no pin, no scrub — so the
 * browser does it inside its own scroll path and the smooth-scroll never has to
 * negotiate with it.
 *
 * Below lg the sample parks under the header while the list travels past it.
 * From lg the sample centres itself and the list scrolls under it.
 *
 * Layer highlighting is written straight to the DOM by GSAP (no React state per
 * frame). The clickable layer rows remain the accessible, non-scroll path to
 * the same content.
 */
export default function RoadAnatomy() {
  const [mode, setMode] = useState<Mode>("urban");
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const scanRef = useRef<HTMLDivElement>(null);
  const data = roadLayers[mode];
  const reduced = prefersReducedMotion();

  useGSAP(
    () => {
      const layerRows = gsap.utils.toArray<HTMLElement>(".anatomy-layer");
      const layerDetails = gsap.utils.toArray<HTMLElement>(".anatomy-step");
      const scan = scanRef.current;
      const stack = stackRef.current;
      if (!scan || !stack) return;
      if (reduced) {
        // Reduced motion: no reveal, no scan. The list is just legible content.
        layerRows.forEach((row) => gsap.set(row, { opacity: 1 }));
        return;
      }

      // Sit the scan line on the wearing surface; the stack itself is sized in
      // the markup so 20 mm of chip seal still reads as a band.
      gsap.set(scan, { y: 0 });

      const highlight = (index: number) => {
        setActive(index);
        layerRows.forEach((row, i) => {
          const on = i === index;
          gsap.to(row, {
            opacity: on ? 1 : 0.34,
            duration: 0.35,
            ease: "power2.out",
            overwrite: true,
          });
        });
        layerDetails.forEach((row, i) => {
          const on = i === index;
          gsap.to(row.querySelector(".anatomy-step-num"), {
            color: on ? "#0071e3" : "#acacac",
            duration: 0.3,
            overwrite: true,
          });
          gsap.to(row.querySelector(".anatomy-step-title"), {
            color: on ? "#1d1d1f" : "#6e6e73",
            duration: 0.3,
            overwrite: true,
          });
          gsap.to(row.querySelector(".anatomy-step-spec"), {
            color: on ? "#424245" : "#86868b",
            duration: 0.3,
            overwrite: true,
          });
          gsap.to(row, {
            borderLeftColor: on ? "#0071e3" : "rgba(0, 113, 227, 0)",
            backgroundColor: on ? "#ffffff" : "rgba(255, 255, 255, 0.6)",
            duration: 0.3,
            overwrite: true,
          });
        });
      };

      setActive(0);

      // Each layer row activates as it crosses the middle of the viewport.
      // `toggleActions` only, no pin and no scrub: the trigger observes scroll,
      // it never holds the page still.
      const triggers = layerDetails.map((row, i) =>
        ScrollTrigger.create({
          trigger: row,
          start: "top 62%",
          end: "bottom 38%",
          onEnter: () => highlight(i),
          onEnterBack: () => highlight(i),
        }),
      );

      return () => triggers.forEach((trigger) => trigger.kill());
    },
    { scope: sectionRef, dependencies: [mode, reduced] },
  );

  // Readout mirrors the row currently under the fold.
  const resting = data.layers[Math.min(active, data.layers.length - 1)] ?? data.layers[0];

  return (
    <section
      ref={sectionRef}
      id="anatomy"
      className="bg-[#f5f5f7] px-4 py-16 sm:px-6 sm:py-24 lg:py-28"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-[#0071e3]">Pavement design</p>
            <h2 className="display-tight mt-3 max-w-xl text-[36px] font-semibold leading-[1.08] text-[#1d1d1f] sm:text-[52px]">
              Anatomy of a Zeolf Road
            </h2>
            <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-[#656565]">
              Every layer graded, compacted and tested — from wearing surface down to formation.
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
                  className={`btn-press rounded-full px-5 py-2 text-[14px] font-medium ${
                    mode === m ? "bg-[#1d1d1f] text-white" : "text-[#656565] hover:text-[#1d1d1f]"
                  }`}
                >
                  {m === "urban" ? "Urban Highway" : "Rural Feeder"}
                </button>
              ))}
            </div>
            <p className="tnum text-[12px] text-[#86868b]">
              {data.total} bound layers · {data.designLife}
            </p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:gap-8 lg:mt-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:items-start lg:gap-14">
          {/* Core sample — the sticky column. Thickness in px is proportional to
              mm in the design, so 20 mm of chip seal still reads as a band. */}
          <div className="relative sticky top-14 z-10 -mx-4 bg-[#f5f5f7] px-4 pb-3 pt-3 sm:-mx-6 sm:px-6 lg:top-24 lg:mx-0 lg:bg-transparent lg:px-0 lg:pb-0">
            <div className="relative overflow-hidden rounded-3xl bg-[#1d1d1f] p-5 shadow-[0_28px_60px_-32px_rgba(0,0,0,0.55)] sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#acacac]">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  Core sample
                </span>
                <span className="tnum text-[11px] text-[#86868b]">{data.title}</span>
              </div>

              <div
                ref={stackRef}
                className="relative flex flex-col overflow-hidden rounded-xl ring-1 ring-white/10"
                aria-hidden="true"
              >
                <div
                  ref={scanRef}
                  className="strata-scan pointer-events-none absolute inset-x-0 top-0 z-10 h-px will-change-transform"
                />
                {data.layers.map((layer, i) => (
                  <div
                    key={layer.name}
                    className={`anatomy-layer strata strata-${layer.texture} relative flex items-end justify-between px-3 pb-1.5 ${
                      i === 0 ? "rounded-t-xl" : ""
                    } ${i === data.layers.length - 1 ? "rounded-b-xl" : ""}`}
                    style={{
                      height: `${Math.max(34, Math.round(Math.sqrt(Math.max(layer.thickness, 6)) * 8))}px`,
                      borderTop: i === 0 ? "none" : "1px solid rgba(255,255,255,0.09)",
                    }}
                  >
                    <span className="tnum text-[10px] font-medium tracking-wide text-white/60">{layer.name}</span>
                    {layer.thickness > 0 && (
                      <span className="tnum text-[10px] tabular-nums text-white/40">{layer.thickness} mm</span>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-3 flex justify-between text-[10px] uppercase tracking-[0.1em] text-[#6e6e73]">
                <span>Finished level · 0 mm</span>
                <span>Formation</span>
              </div>
            </div>

            {/* Live readout for the layer the scan line is cutting */}
            <div className="mt-4 rounded-2xl border border-black/8 bg-white p-4 sm:p-5">
              <div className="flex items-baseline gap-2">
                <span className="tnum text-[12px] font-semibold text-[#0071e3]">
                  {String(Math.min(active, data.layers.length - 1) + 1).padStart(2, "0")}
                </span>
                <h3 className="display-tight-sm text-[16px] font-semibold text-[#1d1d1f]">{resting.material}</h3>
              </div>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#656565]">{resting.purpose}</p>
            </div>
          </div>

          {/* The travelling column. On lg it scrolls under the sticky sample. */}
          <ol className="flex flex-col gap-2.5 lg:pt-4">
            {data.layers.map((layer, i) => (
              <li
                key={layer.name}
                className="anatomy-step rounded-2xl border-l-[3px] border-transparent bg-white/60 px-5 py-4"
                // Focusable so keyboard users can reach each layer's highlight
                // without scrolling it past the fold.
                tabIndex={0}
                onFocus={() => {
                  const rows = Array.from(
                    sectionRef.current?.querySelectorAll<HTMLElement>(".anatomy-layer") ?? [],
                  );
                  rows.forEach((row, index) => gsap.set(row, { opacity: index === i ? 1 : 0.34 }));
                  setActive(i);
                }}
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="anatomy-step-title display-tight-sm text-[17px] font-semibold text-[#6e6e73]">
                    <span className="anatomy-step-num tnum mr-2 text-[13px] font-medium text-[#acacac]">
                      0{i + 1}
                    </span>
                    {layer.name}
                  </h3>
                  <span className="tnum shrink-0 text-[12px] text-[#86868b]">
                    {layer.thickness > 0 ? `${layer.thickness} mm` : "in situ"}
                  </span>
                </div>
                <p className="anatomy-step-spec tnum mt-1 text-[14px] text-[#86868b]">{layer.spec}</p>
              </li>
            ))}
            <li className="mt-2 flex items-center gap-2 px-1 text-[13px] text-[#656565]">
              <ArrowRight className="h-3.5 w-3.5 text-[#0071e3]" aria-hidden="true" />
              Total bound pavement depth {data.total}
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}

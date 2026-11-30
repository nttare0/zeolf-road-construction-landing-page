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
 * Desktop: the section pins and a scan line travels down the strata in step
 * with the scroll. Layer highlighting is driven by GSAP directly (no React
 * state per frame), and only while ScrollTrigger is enabled. Without pinning
 * (mobile, reduced motion) the same highlight follows the section through the
 * viewport. The active layer's material + purpose is shown beside the stack so
 * the scrub actually teaches something.
 */
export default function RoadAnatomy() {
  const [mode, setMode] = useState<Mode>("urban");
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
      if (reduced) return;

      // The thin scale is eased so 20 mm of chip seal still gets a readable band.
      const cum = (() => {
        let sum = 0;
        return data.layers.map((layer) => (sum += Math.sqrt(Math.max(layer.thickness, 6))));
      })();
      const total = cum[cum.length - 1];
      const boundaries = cum.map((v) => v / total);

      const setActive = (index: number) => {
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

      const placeScan = (progress: number) => {
        const y = gsap.utils.clamp(0, 1, progress) * stack.offsetHeight;
        gsap.set(scan, { y });
        const next = boundaries.findIndex((b) => progress <= b);
        setActive(next === -1 ? data.layers.length - 1 : next);
      };

      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        // Shortened from 110% so the cut-through reads as one deliberate beat
        // rather than a long stretch of scroll that goes nowhere.
        const trigger = ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top top",
          end: "+=85%",
          pin: true,
          scrub: 0.5,
          onUpdate: (self) => placeScan(self.progress),
        });
        placeScan(0);
        return () => trigger.kill();
      });

      mm.add("(max-width: 1023px)", () => {
        const trigger = ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top 80%",
          end: "bottom 55%",
          onUpdate: (self) => placeScan(self.progress),
        });
        placeScan(0);
        return () => trigger.kill();
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [mode, reduced] },
  );

  // The readout is the resting state; the scan line highlights rows directly.
  const resting = data.layers[0];

  return (
    <section
      ref={sectionRef}
      id="anatomy"
      className="bg-[#f5f5f7] px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-[#0071e3]">Pavement design</p>
            <h2 className="display-tight mt-3 max-w-xl text-[36px] font-semibold leading-[1.08] text-[#1d1d1f] sm:text-[52px]">
              Anatomy of a Zeolf Road
            </h2>
            <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-[#656565]">
              Every layer graded, compacted and tested — scroll to cut through the pavement from wearing surface to
              formation.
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

        <div className="mt-10 grid grid-cols-1 gap-5 sm:gap-8 lg:mt-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:items-center">
          {/* Core sample — thickness in px is proportional to mm in the design */}
          <div className="relative">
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
            <div className="mt-4 rounded-2xl border border-black/8 bg-white/70 p-4 backdrop-blur-sm sm:p-5">
              <div className="flex items-baseline gap-2">
                <span className="tnum text-[12px] font-semibold text-[#0071e3]">01</span>
                <h3 className="display-tight-sm text-[16px] font-semibold text-[#1d1d1f]">{resting.material}</h3>
              </div>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#656565]">{resting.purpose}</p>
            </div>
          </div>

          <ol className="flex flex-col justify-center gap-2.5">
            {data.layers.map((layer, i) => (
              <li
                key={layer.name}
                className="anatomy-step rounded-2xl border-l-[3px] border-transparent bg-white/60 px-5 py-4"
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

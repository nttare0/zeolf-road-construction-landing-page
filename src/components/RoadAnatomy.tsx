import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { roadLayers } from "../config/zeolfConfig";
import { prefersReducedMotion } from "../hooks/useSmoothScroll";

gsap.registerPlugin(ScrollTrigger);

type Mode = "urban" | "rural";

/**
 * Pinned "Anatomy of a Zeolf Road" layer breakdown.
 * Toggle between urban and rural cross-sections; scrub highlights
 * each structural layer top-down as the user scrolls.
 */
export default function RoadAnatomy() {
  const [mode, setMode] = useState<Mode>("urban");
  const sectionRef = useRef<HTMLElement>(null);
  const data = roadLayers[mode];

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const rows = sectionRef.current?.querySelectorAll(".anatomy-row") ?? [];
      const bars = sectionRef.current?.querySelectorAll(".anatomy-bar") ?? [];
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=160%",
          pin: true,
          scrub: 0.6,
        },
      });
      tl.fromTo(rows, { opacity: 0.35 }, { opacity: 1, stagger: 0.5, ease: "none" }).fromTo(
        bars,
        { opacity: 0.35 },
        { opacity: 1, stagger: 0.5, ease: "none" },
        0,
      );
    },
    { scope: sectionRef, dependencies: [mode] },
  );

  return (
    <section ref={sectionRef} id="anatomy" className="flex min-h-svh items-center bg-[#f5f5f7] px-4 py-20 sm:px-6">
      <div className="mx-auto w-full max-w-6xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="display-tight max-w-xl text-[36px] font-semibold leading-[1.08] text-[#1d1d1f] sm:text-[52px]">
              Anatomy of a Zeolf Road
            </h2>
            <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-[#656565]">
              Every layer graded, compacted and tested — scroll to build the road from subgrade to surface.
            </p>
          </div>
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
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Cross-section diagram — crisp geometry, heights proportional to layer thickness */}
          <div className="flex flex-col justify-end overflow-hidden rounded-3xl bg-[#1d1d1f] p-6 sm:p-8" aria-hidden="true">
            <p className="mb-5 text-[13px] font-medium text-[#acacac]">{data.title}</p>
            <div className="flex flex-col gap-1.5">
              {data.layers.map((layer, i) => (
                <div
                  key={layer.name}
                  className="anatomy-bar rounded-lg"
                  style={{
                    height: `${layer.height * 1.6}px`,
                    background: i === 0 ? "#0071e3" : i === data.layers.length - 1 ? "#656565" : "#424245",
                  }}
                />
              ))}
            </div>
            <div className="mt-4 flex justify-between text-[11px] text-[#acacac]">
              <span>0 mm</span>
              <span>Finished level</span>
            </div>
          </div>

          <ol className="flex flex-col justify-center gap-3">
            {data.layers.map((layer, i) => (
              <li key={layer.name} className="anatomy-row rounded-2xl bg-white p-5" style={{ opacity: 0.35 }}>
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="display-tight-sm text-[17px] font-semibold text-[#1d1d1f]">
                    <span className="tnum mr-2 text-[13px] font-medium text-[#acacac]">0{i + 1}</span>
                    {layer.name}
                  </h3>
                </div>
                <p className="tnum mt-1 text-[14px] text-[#656565]">{layer.spec}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

import { useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { divisions } from "../config/zeolfConfig";

gsap.registerPlugin(ScrollTrigger);

/**
 * Divisions, travelled sideways.
 *
 * Vertical scroll drives the track horizontally, one division per screen. This
 * is the pattern that holds attention on a long page: the reader is moving
 * forward the whole time, and the section never repeats the same rhythm as the
 * ones around it.
 *
 * Three implementation rules, all of them learned the hard way:
 *
 * 1. The sticky wrapper's height is computed in JS, never a Tailwind class.
 *    The wrapper must be exactly `travel + one screen` tall, and `travel`
 *    depends on how wide the track actually rendered. A fixed `h-[300vh]` is
 *    only correct at one viewport width.
 * 2. `x` and `end` are functions, not numbers, and `invalidateOnRefresh` is on,
 *    so a resize re-measures instead of animating to a stale distance.
 * 3. `pin: true` with `end: () => "+=" + travel` gives exactly one pixel of
 *    horizontal travel per pixel of vertical scroll — the GSAP-recommended
 *    form, and the reason the section cannot overshoot or stop short.
 *
 * There is no reduced-motion bail-out and no width cutoff: the markup is a
 * vertical stack that *becomes* a horizontal track only when the effect
 * initialises, so the section is readable even if the script never runs.
 */
export default function HorizontalDivisions() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);

  useGSAP(
    () => {
      const wrap = wrapRef.current;
      const track = trackRef.current;
      if (!wrap || !track) return;

      const travel = () => Math.max(0, track.scrollWidth - window.innerWidth);
      // Wrapper = travel distance + one viewport, and Track = the scroll
      // distance. Setting it here keeps the two in the same frame as the tween.
      wrap.style.height = `${travel() + window.innerHeight}px`;

      const tween = gsap.to(track, {
        x: () => -travel(),
        ease: "none",
        scrollTrigger: {
          trigger: wrap,
          start: "top top",
          end: () => `+=${travel()}`,
          pin: true,
          scrub: 0.5,
          invalidateOnRefresh: true,
          onRefresh: () => {
            wrap.style.height = `${travel() + window.innerHeight}px`;
          },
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
        wrap.style.height = "";
      };
    },
    { scope: wrapRef },
  );

  return (
    <section id="divisions" className="bg-[#fbfbfd]">
      <div className="mx-auto max-w-6xl px-4 pb-8 pt-20 sm:px-6 sm:pt-28">
        <div className="flex items-end justify-between gap-6">
          <div>
            <h2 className="display-tight max-w-2xl text-[36px] font-semibold leading-[1.08] text-[#1d1d1f] sm:text-[52px]">
              Core Infrastructure Divisions
            </h2>
            <p className="mt-4 max-w-xl text-[17px] leading-[1.6] text-[#656565]">
              Three divisions, one engineering standard — from GPS-guided grading to the final wearing surface.
            </p>
          </div>
          <p className="tnum hidden shrink-0 items-center gap-2 text-[12px] font-medium text-[#86868b] md:flex">
            <span className="text-[#1d1d1f]">{String(index + 1).padStart(2, "0")}</span>
            <span className="h-px w-6 bg-black/15" />
            {String(divisions.length).padStart(2, "0")}
          </p>
        </div>
      </div>

      <div ref={wrapRef} className="relative overflow-hidden">
        <ul
          ref={trackRef}
          className="flex h-[100svh] flex-nowrap will-change-transform"
        >
          {divisions.map((division, i) => (
            <li
              key={division.id}
              id={division.id}
              className="relative flex h-full w-screen shrink-0 flex-col justify-end overflow-hidden bg-[#1d1d1f]"
            >
              <img
                src={division.image}
                alt={division.imageAlt}
                className="absolute inset-0 h-full w-full object-cover"
                loading={i === 0 ? "eager" : "lazy"}
              />
              <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.84)_0%,rgba(0,0,0,0.48)_36%,rgba(0,0,0,0.12)_68%,transparent_100%)]" />

              <span
                aria-hidden="true"
                className="tnum pointer-events-none absolute right-4 top-8 text-[22vw] font-semibold leading-none text-white/10 sm:right-10 md:text-[160px]"
              >
                {String(i + 1).padStart(2, "0")}
              </span>

              <div className="relative w-full max-w-6xl px-4 pb-10 sm:px-6 md:mx-auto md:pb-16">
                <h3 className="display-tight max-w-2xl text-[30px] font-semibold leading-[1.05] text-white sm:text-[44px] md:text-[54px]">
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
                  className="btn-press mt-7 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[14px] font-medium text-[#1d1d1f] hover:bg-white/90"
                >
                  Explore division
                  <ArrowRight className="size-4" strokeWidth={2} />
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto flex max-w-6xl gap-1.5 px-4 pb-16 pt-6 sm:px-6">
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

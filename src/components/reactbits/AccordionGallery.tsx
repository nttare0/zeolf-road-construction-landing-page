import { useCallback, useId, useMemo, useState, type CSSProperties } from "react";
import { responsiveSrc, responsiveSrcSet } from "../../lib/images";
import { prefersReducedMotion } from "../../hooks/useSmoothScroll";

export type AccordionGalleryItem = {
  image: string;
  label: string;
  link?: string;
  /** Falls back to the label when the caller has nothing better. */
  alt?: string;
};

export type AccordionGalleryProps = {
  items: AccordionGalleryItem[];
  /** Panel that starts open. */
  defaultIndex?: number;
  /** Share of the run the open panel takes: 0.52 leaves 0.48 for the rest. */
  expandRatio?: number;
  trigger?: "hover" | "click";
  /** Colour of the open panel's rule and index. */
  accentColor?: string;
  /** Base of the gradient behind the label. */
  overlayColor?: string;
  textColor?: string;
  /** Photographs rest desaturated and come back to colour as they open. */
  grayscale?: boolean;
  showLabels?: boolean;
  duration?: number;
  /**
   * GSAP-style ease name, mapped to a cubic-bezier. Only the `*.out` family is
   * honoured, because an accordion that eases in reads as slow.
   */
  ease?: string;
  /** 0 to 1: how far the photograph drifts inside its frame as panels open. */
  parallax?: number;
  /** Degrees of rotation on the panels either side of the open one. */
  tilt?: number;
  /** Seconds of delay per panel of distance from the open one. */
  stagger?: number;
  height?: number;
  gap?: number;
  radius?: number;
  orientation?: "horizontal" | "vertical";
  className?: string;
};

const EASES: Record<string, string> = {
  "power1.out": "cubic-bezier(0.25, 1, 0.5, 1)",
  "power2.out": "cubic-bezier(0.22, 1, 0.36, 1)",
  "power3.out": "cubic-bezier(0.16, 1, 0.3, 1)",
  "power4.out": "cubic-bezier(0.13, 1, 0.2, 1)",
  "expo.out": "cubic-bezier(0.16, 1, 0.3, 1)",
};

/**
 * Accordion gallery.
 *
 * A run of photographs that opens a panel at a time, used for "what we build":
 * five sites as one horizontal strip instead of five stacked cards. The open
 * panel takes `expandRatio` of the width; the rest share what is left, so the
 * proportions stay constant whatever the number of panels.
 *
 * `flex-grow` is what animates — it is a plain number, so the browser
 * interpolates it on the compositor-friendly path and no measuring happens in
 * JavaScript. Everything else (parallax drift, the tilt on the neighbours, the
 * desaturated rest state) hangs off the same `active` flag.
 *
 * A panel that is not open swallows its own click and opens instead: on a
 * touch screen there is no hover to discover the panel with, so the first tap
 * has to be the reveal, and the second tap follows the link.
 */
export default function AccordionGallery({
  items,
  defaultIndex = 0,
  expandRatio = 0.52,
  trigger = "hover",
  accentColor = "#0071e3",
  overlayColor = "#060010",
  textColor = "#ffffff",
  grayscale = false,
  showLabels = true,
  duration = 0.6,
  ease = "power3.out",
  parallax = 0.5,
  tilt = 8,
  stagger = 0.06,
  height = 460,
  gap = 10,
  radius = 16,
  orientation = "horizontal",
  className = "",
}: AccordionGalleryProps) {
  const [active, setActive] = useState(defaultIndex);
  const labelId = useId();
  const vertical = orientation === "vertical";
  const last = Math.max(items.length - 1, 1);

  const timing = useMemo(() => {
    const reduce = prefersReducedMotion();
    return {
      reduce,
      ease: EASES[ease] ?? EASES["power3.out"],
      duration: reduce ? 1 : duration,
      stagger: reduce ? 0 : stagger,
    };
  }, [duration, ease, stagger]);

  // Grow values, not widths: the open panel gets `expandRatio` and every other
  // panel splits the remainder, so the ratios hold for any number of panels.
  const growFor = useCallback(
    (index: number) => (index === active ? expandRatio : (1 - expandRatio) / last),
    [active, expandRatio, last],
  );

  return (
    <div
      id="what-we-build-gallery"
      className={`flex ${vertical ? "flex-col" : "flex-row"} ${className}`}
      style={{ height, gap }}
    >
      {items.map((item, index) => {
        const isActive = index === active;
        const offset = index - active;
        const transition: CSSProperties = {
          flexGrow: growFor(index),
          transitionProperty: "flex-grow, filter",
          transitionDuration: `${timing.duration}s`,
          transitionTimingFunction: timing.ease,
          transitionDelay: `${Math.min(Math.abs(offset) * timing.stagger, 0.24)}s`,
          borderRadius: radius,
        };

        // Neighbours lean away from the open panel; the open one sits straight.
        const degrees = timing.reduce ? 0 : Math.sign(offset) * tilt * Math.min(Math.abs(offset), 1);
        const rotate = vertical ? `rotateX(${-degrees}deg)` : `rotateY(${degrees}deg)`;

        return (
          <a
            key={item.image + item.label}
            href={item.link}
            aria-labelledby={`${labelId}-${index}`}
            onMouseEnter={trigger === "hover" ? () => setActive(index) : undefined}
            onFocus={(event) => {
              // Keyboard focus opens the panel; a pointer press must not, or the
              // focus that a tap fires would pre-open the panel and the click
              // that follows would navigate instead of expanding it first.
              if (event.currentTarget.matches(":focus-visible")) setActive(index);
            }}
            onClick={(event) => {
              if (!isActive) {
                event.preventDefault();
                setActive(index);
              }
            }}
            className="group/panel relative block min-w-0 shrink overflow-hidden outline-offset-4"
            style={{
              ...transition,
              filter: grayscale && !isActive ? "grayscale(1)" : "none",
              transform: isActive ? "none" : rotate,
              transformOrigin: vertical ? "center top" : "center center",
              boxShadow: isActive ? "0 22px 44px -30px rgba(0,0,0,0.5)" : "none",
            }}
          >
            {/* The photograph is oversized by `parallax` and drifts the other
                way as its panel opens, so the frame moves inside the crop. */}
            <span
              className="absolute inset-0 block transition-transform duration-700 ease-out"
              style={{
                transform:
                  timing.reduce
                    ? "none"
                    : isActive
                      ? `scale(${1 + parallax * 0.04})`
                      : `scale(${1 + parallax * 0.26}) translateX(${parallax * 2}%)`,
                transitionTimingFunction: timing.ease,
              }}
            >
              <img
                src={responsiveSrc(item.image)}
                srcSet={responsiveSrcSet(item.image)}
                sizes={vertical ? "100vw" : "(min-width: 1024px) 560px, 55vw"}
                alt={item.alt ?? item.label}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </span>

            {/* Gradient only under the label: the photographs are evidence and
                should not be washed over. */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5"
              style={{ background: `linear-gradient(to top, ${overlayColor}E6, transparent)` }}
            />

            {showLabels ? (
              <span
                id={`${labelId}-${index}`}
                className={`absolute inset-x-0 bottom-0 flex items-end gap-2 transition-opacity duration-300 ${
                  vertical ? "p-3" : "p-4"
                } ${isActive ? "opacity-100" : "opacity-85"}`}
                style={{ color: textColor }}
              >
                <span
                  className={`font-medium leading-tight ${vertical ? "text-[13px]" : "text-[13px] sm:text-[14px]"}`}
                  style={{ textShadow: "0 1px 12px rgba(0,0,0,0.45)" }}
                >
                  {item.label}
                </span>
              </span>
            ) : null}

            {/* The open panel's rule, drawn in the accent — the one piece of
                colour in the strip, so it is clear which panel is in front. */}
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-0 h-[3px] transition-[width] duration-500 ease-out"
              style={{
                width: isActive ? "100%" : "0%",
                background: accentColor,
                transitionTimingFunction: timing.ease,
                transitionDuration: `${timing.duration}s`,
              }}
            />
          </a>
        );
      })}
    </div>
  );
}

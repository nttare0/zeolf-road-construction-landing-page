import { useCallback, useEffect, useRef, type CSSProperties, type RefObject } from "react";

/**
 * Variable Proximity — the headline thickens toward the pointer.
 *
 * Each letter carries its own `font-variation-settings`, interpolated between
 * two states by how close the pointer is to that letter's centre. The face has
 * to be a variable font with real axes: this site self-hosts Inter var with
 * `wght` 100–900 and `opsz` 14–32, so both axes move.
 *
 * Three decisions worth naming:
 *
 * - The resting state is the design's own: letters sit at the weight the
 *   headline already had (600), and proximity *adds* weight up to 900. Drop the
 *   pointer and the page returns to the typography in the stylesheet.
 * - Words are wrapped in `inline-block` spans, letters inside them. Splitting
 *   at letters alone would let a line break mid-word once the letters grow.
 * - It is off for touch and for `prefers-reduced-motion`: a phone has no
 *   pointer to be near, and a reader who asked for still text gets still text.
 */

type Falloff = "linear" | "exponential" | "gaussian";

type Axis = [axis: string, value: number];

const AXIS_PATTERN = /'([a-z]{4})'\s+(-?[\d.]+)/gi;

/** "'wght' 600, 'opsz' 32" -> [["wght", 600], ["opsz", 32]] */
function parseSettings(settings: string): Axis[] {
  const axes: Axis[] = [];
  for (const match of settings.matchAll(AXIS_PATTERN)) {
    axes.push([match[1], Number(match[2])]);
  }
  return axes;
}

const formatSettings = (axes: Axis[]) => axes.map(([tag, value]) => `'${tag}' ${value.toFixed(2)}`).join(", ");

const falloffCurve = (distance: number, radius: number, falloff: Falloff) => {
  const ratio = Math.min(Math.max(distance / radius, 0), 1);
  switch (falloff) {
    case "exponential":
      return Math.pow(1 - ratio, 2);
    case "gaussian":
      return Math.exp(-0.5 * Math.pow(ratio * 2.5, 2));
    default:
      return 1 - ratio;
  }
};

type VariableProximityProps = {
  label: string;
  fromFontVariationSettings: string;
  toFontVariationSettings: string;
  containerRef: RefObject<HTMLElement | null>;
  radius?: number;
  falloff?: Falloff;
  /** 0 = snaps, 1 = never arrives. 0.15 is a settle of a few frames. */
  smoothing?: number;
  className?: string;
  style?: CSSProperties;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
};

export default function VariableProximity({
  label,
  fromFontVariationSettings,
  toFontVariationSettings,
  containerRef,
  radius = 150,
  falloff = "linear",
  smoothing = 0.15,
  className = "",
  style,
  as: Tag = "span",
}: VariableProximityProps) {
  const lettersRef = useRef<HTMLSpanElement[]>([]);
  const centresRef = useRef<{ x: number; y: number }[]>([]);
  const targetsRef = useRef<number[]>([]);
  const currentRef = useRef<number[]>([]);
  const frameRef = useRef<number | null>(null);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);

  const from = parseSettings(fromFontVariationSettings);
  const to = parseSettings(toFontVariationSettings);

  const measure = useCallback(() => {
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    centresRef.current = lettersRef.current.map((letter) => {
      const box = letter.getBoundingClientRect();
      return { x: box.left + box.width / 2 + scrollX, y: box.top + box.height / 2 + scrollY };
    });
  }, []);

  useEffect(() => {
    const letters = lettersRef.current;
    if (!letters.length) return;

    const still =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(hover: none)").matches ||
      typeof window.PointerEvent === "undefined";

    // Everyone starts at the resting weight, still or not.
    letters.forEach((letter) => {
      letter.style.fontVariationSettings = formatSettings(from);
    });
    if (still) return;

    currentRef.current = letters.map(() => 0);
    targetsRef.current = letters.map(() => 0);
    measure();

    const apply = () => {
      const current = currentRef.current;
      const targets = targetsRef.current;
      const axes = from.map(([tag, start], index) => {
        const end = to[index]?.[1] ?? start;
        return [tag, start, end] as const;
      });

      letters.forEach((letter, index) => {
        current[index] += (targets[index] - current[index]) * smoothing;
        const strength = Math.min(Math.max(current[index], 0), 1);
        letter.style.fontVariationSettings = formatSettings(
          axes.map(([tag, start, end]) => [tag, start + (end - start) * strength]),
        );
      });

      const settled = targets.every((target, index) => Math.abs(target - current[index]) < 0.002);
      const active = targets.some((target) => target > 0.002);
      frameRef.current = settled && !active ? null : requestAnimationFrame(apply);
    };

    const start = () => {
      if (frameRef.current === null) frameRef.current = requestAnimationFrame(apply);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointerRef.current = { x: event.clientX + window.scrollX, y: event.clientY + window.scrollY };

      const pointer = pointerRef.current;
      centresRef.current.forEach((centre, index) => {
        if (!centre) return;
        const dx = pointer.x - centre.x;
        const dy = pointer.y - centre.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        targetsRef.current[index] = falloffCurve(distance, radius, falloff);
      });
      start();
    };

    const onPointerLeave = () => {
      targetsRef.current = letters.map(() => 0);
      start();
    };

    const onLayout = () => {
      measure();
      onPointerLeave();
    };

    // The headline is one screen of a long page; while it is scrolled away there
    // is no point measuring anything, so the pointer listener is gated by the
    // hero's own visibility.
    let visible = true;
    const observer = containerRef.current
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (!visible) onPointerLeave();
        })
      : null;
    if (observer && containerRef.current) observer.observe(containerRef.current);
    const onPointerMoveIfVisible = (event: PointerEvent) => {
      if (visible) onPointerMove(event);
    };

    window.addEventListener("pointermove", onPointerMoveIfVisible, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", onLayout);
    window.addEventListener("scroll", measure, { passive: true });

    // The face may land after first paint (font-display: swap), which moves
    // every letter centre; measure again when it does.
    document.fonts?.ready.then(measure).catch(() => undefined);

    return () => {
      window.removeEventListener("pointermove", onPointerMoveIfVisible);
      observer?.disconnect();
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onLayout);
      window.removeEventListener("scroll", measure);
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    };
    // `from`/`to` are parsed from strings that never change for a given hero.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [label, fromFontVariationSettings, toFontVariationSettings, radius, falloff, smoothing, measure, containerRef]);

  let letterIndex = 0;
  const words = label.split(" ");

  return (
    <Tag className={className} style={{ ...style, fontVariationSettings: fromFontVariationSettings }}>
      {words.map((word, wordIndex) => (
        <span key={`${word}-${wordIndex}`} aria-hidden="true" className="inline-block whitespace-nowrap">
          {Array.from(word).map((character) => {
            const index = letterIndex++;
            return (
              <span
                key={`${character}-${index}`}
                ref={(node) => {
                  if (node) lettersRef.current[index] = node;
                }}
                className="inline-block"
                style={{ fontVariationSettings: fromFontVariationSettings }}
              >
                {character}
              </span>
            );
          })}
          {/* A non-breaking space inside the word block: a plain trailing space
              would be trimmed by white-space handling and the words would touch. */}
          {wordIndex < words.length - 1 ? "\u00A0" : null}
        </span>
      ))}
      <span className="sr-only">{label}</span>
    </Tag>
  );
}

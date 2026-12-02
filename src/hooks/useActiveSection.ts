/**
 * Light the navigation link for the section the reader is actually looking at.
 *
 * The header was a fixed set of five links with no state: at 4,000px down the
 * page, nothing said where you were or that the list tracked anything. A rail
 * of links that never moves reads as decoration.
 *
 * Implementation notes that matter:
 *
 * - One IntersectionObserver over the sections, with a band near the top of the
 *   viewport. Section-based, not scroll-offset arithmetic, so it keeps working
 *   on a 390px phone where the sections have wildly different heights.
 * - The band is negative on top: a link lights up when its section's top has
 *   passed under the header, and goes out when the next one arrives. Using
 *   `rootMargin: "-64px 0px -55%"` means the active window is the upper half of
 *   the screen.
 * - Anything short of a full intersection is enough (threshold 0), because the
 *   anatomy section is taller than a laptop screen and would never reach a
 *   mid-viewport threshold.
 * - The hook returns the *section id*; it never touches the DOM. The nav decides
 *   how to show it, which is why this is testable and why the footer, later, can
 *   use the same signal.
 */
import { useEffect, useState } from "react";

export function useActiveSection(ids: readonly string[]) {
  // Seeded from the hash on the first render, not in an effect: a page opened
  // on /#projects should show "Projects" lit before paint, and an effect that
  // immediately calls setState would paint the empty state first and then
  // correct itself. Reading location during render is safe here because this
  // is a client-only single-page app with no hydration pass to disagree with.
  const [active, setActive] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    const hash = window.location.hash.replace(/^#/, "");
    return ids.includes(hash) ? hash : null;
  });

  useEffect(() => {
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (!sections.length) return;

    const visible = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visible.set(entry.target.id, entry.isIntersecting ? entry.intersectionRect.height : 0);
        }
        // The section occupying the most of the active band wins. Sections here
        // do not overlap, but the anchor sections (projects, anatomy) are short
        // enough that two can be in the band at once during a fast scroll.
        let best: string | null = null;
        let bestHeight = 0;
        for (const [id, height] of visible) {
          if (height > bestHeight) {
            best = id;
            bestHeight = height;
          }
        }
        setActive(best);
      },
      {
        // Top: below the 48px header. Bottom: the upper 45% of the viewport, so
        // a section only counts once it is genuinely the thing being read.
        rootMargin: "-64px 0px -45% 0px",
        threshold: [0, 0.05],
      },
    );

    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

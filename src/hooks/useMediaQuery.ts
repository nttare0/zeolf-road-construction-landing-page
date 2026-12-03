import { useEffect, useState } from "react";

/**
 * Live media-query match.
 *
 * Used to swap a section's layout between two genuinely different compositions
 * — the product grid and the product scroll stack — rather than trying to make
 * one markup serve both. Re-renders when the query flips, so a rotation or a
 * resized window lands on the right one.
 *
 * The first render is always `false`, on the server and in the browser alike,
 * because the document arrives prerendered (`scripts/prerender.mjs`) and
 * hydration only works if the first client render produces the markup that is
 * already there. Seeding this from `matchMedia` meant the server could not know
 * the answer — it has no window — so the two disagreed on any screen wide
 * enough to matter, and React threw the prerendered page away and drew it
 * again. The effect below sets the real answer on the first commit after mount,
 * which is one frame of the compact composition for a section that is below
 * the fold in every case; the alternative was a page that paints twice.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const list = window.matchMedia(query);
    const onChange = () => setMatches(list.matches);
    onChange();
    list.addEventListener("change", onChange);
    return () => list.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}

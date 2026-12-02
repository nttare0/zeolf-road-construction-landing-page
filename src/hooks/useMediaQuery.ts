import { useEffect, useState } from "react";

/**
 * Live media-query match.
 *
 * Used to swap a section's layout between two genuinely different compositions
 * — the product grid and the product scroll stack — rather than trying to make
 * one markup serve both. Re-renders when the query flips, so a rotation or a
 * resized window lands on the right one.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches,
  );

  useEffect(() => {
    const list = window.matchMedia(query);
    const onChange = () => setMatches(list.matches);
    onChange();
    list.addEventListener("change", onChange);
    return () => list.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}

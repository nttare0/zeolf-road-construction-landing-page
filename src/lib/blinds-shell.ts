/**
 * A second chance at the opening, for a document that was not inked.
 *
 * The curtain belongs to `index.html`: it is set in the head, before anything
 * paints, because that is the only place a page can be covered without showing
 * itself first. But that document is cacheable — a tab left open since before a
 * deploy, a browser or a proxy with its own idea of when a shell is stale — and
 * a reader can end up with an *older* shell whose arrival is missing even though
 * this bundle is fresh, since the bundle's URLs change with every build.
 *
 * That is the one case this file exists for. The newest thing on the page is
 * always the bundle, so this is the earliest moment that can tell the shell
 * missed it, and the latest that can still do something: ink the page now and
 * hand it to the same opening the head script uses. React has not rendered yet,
 * so nothing is being covered up — the reader is looking at an empty page.
 *
 * On a current shell the attribute is already there and this returns at the
 * first line; it never re-inks a page that was already inked, and it never runs
 * for a reader who has asked for less motion.
 */
export function inkIfShellMissedIt() {
  const root = document.documentElement;
  if (root.hasAttribute("data-blinds")) return;
  // `data-blinds-done` means the opening already played and finished in this
  // document — which, on a prerendered page, can happen before this bundle has
  // finished downloading. Re-inking then would cover a page the reader is
  // already looking at and play the whole opening a second time (index.html,
  // `clear()`).
  if (root.hasAttribute("data-blinds-done")) return;
  if (typeof window.zeolfBlinds?.arrive !== "function") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  root.setAttribute("data-blinds", "in");
  window.zeolfBlinds.arrive();
}

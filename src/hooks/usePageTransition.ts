import { useEffect } from "react";
import { consumeArrival, coverScreen, markLeaving, revealScreen } from "../lib/pageTransition";

/**
 * Ties the blinds to the two things that actually move a reader between pages
 * here: a link, and the browser going back.
 *
 * A link is intercepted, the blinds are closed, and only then is the navigation
 * allowed to happen — so the next document opens covered. Going back cannot be
 * intercepted, so this page marks itself on the way out and the page that comes
 * back from the back/forward cache plays the opening half on `pageshow`.
 *
 * Links that are not page changes are left completely alone: another site, a
 * file, a mail address, a jump to a heading on this page, a new tab, a download,
 * or a modified click the reader is using to open something elsewhere.
 */
export function usePageTransition() {
  useEffect(() => {
    // index.html turned restoration off so that a reload starts at the top. Now
    // that this document has loaded where the reader wants it, hand the browser
    // its own behaviour back: coming back here with the back button later should
    // still land where they were scrolled to.
    if ("scrollRestoration" in history && history.scrollRestoration === "manual") {
      requestAnimationFrame(() => {
        history.scrollRestoration = "auto";
      });
    }

    // Arriving: index.html has already covered the screen if this page was
    // reached from another one, so the first thing the app does is open it.
    if (consumeArrival()) void revealScreen();

    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      if (consumeArrival()) void revealScreen();
    };

    const onPageHide = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // Marks this document so that if the reader comes back to it, it arrives
      // covered like any other page.
      markLeaving();
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const anchor = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor || anchor.target || anchor.hasAttribute("download")) return;
      if (anchor.dataset.noBlinds !== undefined) return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      // A file rather than a page: nothing to reveal on the other side.
      if (/\.[a-z0-9]{2,5}$/i.test(url.pathname)) return;
      // The same page: a jump to a heading, or a filter that reloads this page
      // with another query. Neither is a change of place, and a full-screen
      // curtain over the page you are already on reads as a mistake.
      if (url.pathname === window.location.pathname) return;

      event.preventDefault();
      void coverScreen().then(() => {
        markLeaving();
        window.location.assign(url.href);
      });
    };

    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("pagehide", onPageHide);
    // Capture, so the blinds close before any other handler can navigate.
    document.addEventListener("click", onClick, true);

    return () => {
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("pagehide", onPageHide);
      document.removeEventListener("click", onClick, true);
    };
  }, []);
}

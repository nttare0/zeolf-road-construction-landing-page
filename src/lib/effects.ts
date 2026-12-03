import { useEffect, type RefObject } from "react";

/**
 * The animation libraries, fetched after the first screen has painted.
 *
 * Nothing on this site draws its first frame with any of them. The page is
 * React and CSS until it is on screen; GSAP, its ScrollTrigger and anime.js
 * only ever move something that is already there. Bundling them into
 * the entry chunk therefore made every reader download and parse 120 kB they
 * could not see the benefit of before anything appeared — on a slow connection
 * that is the difference between a page and a blank screen for a second or two.
 *
 * They are fetched here, once, the first time something asks for them, and all
 * four in one request each so the browser can do them in parallel. Every caller
 * is an effect, and effects run after the browser has painted, so the first
 * screen is already up before this file's promises even start.
 *
 * The catch, and why every caller has to be written for it: these arrive later
 * than the component that wants them. Each consumer cancels itself if it has
 * unmounted in the meantime, and each one re-runs whenever its own dependencies
 * change, so a library that lands late simply initialises then.
 */
export type GsapApi = typeof import("gsap").default;
export type ScrollTriggerApi = typeof import("gsap/ScrollTrigger").ScrollTrigger;
export type AnimeStagger = typeof import("./anime-entry").stagger;
export type AnimeAnimate = typeof import("./anime-entry").animate;

/**
 * Only the functions this site actually calls, named one by one.
 *
 * Handing the module namespace around instead (`anime.animate`, `anime.stagger`)
 * reads the same but tells the bundler nothing about which half of each library
 * is used, so the whole thing ships: 66 kB gzipped of code no page ever runs.
 * These are the entry points the site touches, and nothing else is fetched.
 *
 * Motion left this list with the horizontal strip: `animate` and `scroll` were
 * fetched for that pin alone, and with the strip gone the fetch was 28 kB of
 * gzip for a library no effect called. (`motion/react` still powers two React
 * components, which import it directly — that is a different entry point and
 * has nothing to do with this deferred bundle.)
 */
export type Effects = {
  gsap: GsapApi;
  ScrollTrigger: ScrollTriggerApi;
  /** anime.js's `animate` and `stagger` — the catalogue filter. */
  anime: AnimeAnimate;
  stagger: AnimeStagger;
};

let pending: Promise<Effects> | null = null;

/** The libraries. One fetch, shared by every caller on the page. */
export function loadEffects(): Promise<Effects> {
  if (!pending) {
    pending = Promise.all([
      import("gsap"),
      import("gsap/ScrollTrigger"),
      import("./anime-entry"),
    ]).then(
      ([gsapModule, scrollTriggerModule, animeModule]) => {
        const gsap = (gsapModule.default ?? gsapModule) as GsapApi;
        const { ScrollTrigger } = scrollTriggerModule;
        // Registered once, before any caller can create a trigger, because a
        // ScrollTrigger that was never registered is a silent nothing.
        gsap.registerPlugin(ScrollTrigger);
        return {
          gsap,
          ScrollTrigger,
          anime: animeModule.animate,
          stagger: animeModule.stagger,
        };
      },
    );
  }
  return pending;
}

/**
 * `useGSAP`'s job, done with the libraries arriving late.
 *
 * Same shape as the plugin's hook: the callback runs inside a `gsap.context`
 * scoped to `scope`, everything it creates is reverted on unmount, and a change
 * in `dependencies` tears it down and builds it again. The difference is that
 * the callback is only called once the libraries are here, and never called at
 * all if the component has gone by then.
 */
export function useDeferredGSAP(
  callback: (effects: Effects) => void,
  options: { scope?: RefObject<HTMLElement | null>; dependencies?: unknown[] } = {},
) {
  const { scope, dependencies = [] } = options;

  useEffect(() => {
    let cancelled = false;
    let context: ReturnType<GsapApi["context"]> | undefined;

    void loadEffects().then((effects) => {
      if (cancelled) return;
      context = effects.gsap.context(() => callback(effects), scope?.current ?? undefined);
    });

    return () => {
      cancelled = true;
      context?.revert();
    };
    // `dependencies` is the caller's list, exactly as `useGSAP` takes it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);
}

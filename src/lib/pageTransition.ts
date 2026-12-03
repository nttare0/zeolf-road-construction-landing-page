/**
 * The blinds between pages.
 *
 * A page change on this site is a real document load — one shell, one history
 * entry — so the effect cannot be a single animation that survives the jump.
 * It is two halves that meet at the moment of navigation:
 *
 *   leaving   the slats close from the top, then `location.assign` runs
 *   arriving  the new document is already covered (index.html set the flag
 *             before its first paint) and the slats open upwards
 *
 * Everything here talks to the plain DOM in index.html rather than to React:
 * the curtain has to be right at paint time, before any component has mounted,
 * and it must survive being the one thing on screen while the bundle loads.
 */
const FLAG = "zeolf:blinds";
/*
 * One slat travels a whole window height, so it is given real time to do it:
 * a slat takes just over half a second, and each one after it starts a little
 * later, so the twelve of them fan across the screen over about a second.
 *
 * The two numbers carry the effect. Shorten the stagger and the twelve move
 * together and it becomes a wipe; shorten the travel and the columns snap. The
 * closing half is the one that matters most for reading them as blinds, because
 * it is the only half the reader sees the page through.
 */
const SLAT_MS = 560;
const SLAT_STAGGER = 36;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const curtain = () => document.getElementById("page-blinds");
const slatsOf = (curtainEl: HTMLElement) => Array.from(curtainEl.querySelectorAll<HTMLElement>(":scope > span"));

/** How long the closing half takes, in total. */
export const leaveMs = () => SLAT_MS + SLAT_STAGGER * 11;

const motionAllowed = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Close the blinds over the page. Resolves when the last slat has landed, so the
 * caller can navigate at the moment the screen is fully covered.
 */
export function coverScreen(): Promise<void> {
  const el = curtain();
  if (!el || !motionAllowed()) return Promise.resolve();

  el.dataset.on = "true";
  const slats = slatsOf(el);

  return Promise.all(
    slats.map((slat, index) =>
      slat
        .animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], {
          duration: SLAT_MS,
          delay: index * SLAT_STAGGER,
          easing: EASE,
          fill: "both",
        })
        .finished.catch(() => undefined),
    ),
  ).then(() => undefined);
}

/** Open the blinds on the arriving page. Never leaves the screen covered. */
export function revealScreen(): Promise<void> {
  const el = curtain();
  if (!el) return Promise.resolve();

  const html = document.documentElement;

  if (!motionAllowed()) {
    revealInstantly();
    return Promise.resolve();
  }

  el.dataset.on = "true";
  const slats = slatsOf(el);

  return Promise.all(
    slats.map((slat, index) =>
      slat
        .animate([{ transform: "scaleY(1)" }, { transform: "scaleY(0)" }], {
          duration: SLAT_MS,
          delay: index * SLAT_STAGGER,
          easing: EASE,
          fill: "both",
        })
        .finished.catch(() => undefined),
    ),
  )
    .then(() => undefined)
    .finally(() => {
      // The screen is clear: drop the curtain entirely rather than leave twelve
      // slats held open by a fill.
      html.removeAttribute("data-blinds");
      if (el.dataset.on === "true") delete el.dataset.on;
      slats.forEach((slat) => slat.getAnimations().forEach((a) => a.cancel()));
    });
}

/** Clear the curtain with no animation: reduced motion, or as a last resort. */
export function revealInstantly() {
  document.documentElement.removeAttribute("data-blinds");
  const el = curtain();
  if (!el) return;
  delete el.dataset.on;
  slatsOf(el).forEach((slat) => slat.getAnimations().forEach((a) => a.cancel()));
}

/** Remember that the next document should arrive covered. */
export function markLeaving() {
  try {
    sessionStorage.setItem(FLAG, "1");
  } catch {
    /* Private mode with storage refused: the blinds simply do not play. */
  }
}

/** Was this document arrived at from inside the site? Clears the flag. */
export function consumeArrival(): boolean {
  let flagged = false;
  try {
    flagged = sessionStorage.getItem(FLAG) === "1";
    sessionStorage.removeItem(FLAG);
  } catch {
    /* Nothing to read, nothing to clear. */
  }
  return flagged || document.documentElement.hasAttribute("data-blinds");
}

/**
 * Close the blinds over the page and then go. Used for the navigations that are
 * not anchor clicks — the quote drawer handing the reader back to the homepage.
 */
export function leaveTo(url: string) {
  if (!motionAllowed()) {
    window.location.assign(url);
    return;
  }
  coverScreen().then(() => {
    markLeaving();
    window.location.assign(url);
  });
}

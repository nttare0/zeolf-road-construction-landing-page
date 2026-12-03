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
 * a slat takes eight tenths of a second, and each one after it starts a little
 * later, so the twelve of them fan across the screen over about a second and a
 * half. That is slow on purpose — it is the one moment on this site that is
 * allowed to take its time, and at this speed each column is followed down by
 * the eye instead of arriving as a flash.
 *
 * The two numbers carry the effect. Shorten the stagger and the twelve move
 * together and it becomes a wipe; shorten the travel and the columns snap. The
 * closing half is the one that matters most for reading them as blinds, because
 * it is the only half the reader sees the page through.
 */
const SLAT_MS = 800;
const SLAT_STAGGER = 60;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * How long the opening may wait for the photographs that are already on screen.
 *
 * The arriving page spends the whole of the opening behind ink, and a picture
 * that has been requested but not decoded paints as an empty box for a frame or
 * two once the slats lift. Waiting here spends the time the curtain is shut
 * anyway, and the cap is the promise that a slow, broken or refused photograph
 * can never hold the curtain closed.
 */
const PICTURE_WAIT_MS = 700;

const curtain = () => document.getElementById("page-blinds");
const slatsOf = (curtainEl: HTMLElement) => Array.from(curtainEl.querySelectorAll<HTMLElement>(":scope > span"));

/** How long the closing half takes, in total. */
export const leaveMs = () => SLAT_MS + SLAT_STAGGER * 11;

const motionAllowed = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Every picture that is on the first screen of this document, decoding.
 *
 * `decode()` on a picture that is already decoded resolves on the next tick, so
 * the common case costs nothing; on one still in flight it resolves when the
 * browser can paint it, which is exactly what we are waiting for.
 */
function picturesReady() {
  const wait = Array.from(document.images)
    .filter((img) => {
      const box = img.getBoundingClientRect();
      return (
        img.currentSrc !== "" &&
        box.bottom > 0 &&
        box.top < window.innerHeight &&
        box.right > 0 &&
        box.left < window.innerWidth
      );
    })
    .map((img) => img.decode().catch(() => undefined));

  if (wait.length === 0) return Promise.resolve();
  return Promise.race([
    Promise.all(wait),
    new Promise((resolve) => window.setTimeout(resolve, PICTURE_WAIT_MS)),
  ]).then(() => undefined);
}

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
export async function revealScreen(): Promise<void> {
  const el = curtain();
  if (!el) return;

  const html = document.documentElement;

  if (!motionAllowed()) {
    revealInstantly();
    return;
  }

  el.dataset.on = "true";
  const slats = slatsOf(el);

  // Let the first screen's photographs decode under cover before anything moves.
  await picturesReady();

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

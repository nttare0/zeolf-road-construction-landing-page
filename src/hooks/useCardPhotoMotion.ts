import { useEffect, type RefObject } from "react";
import { loadEffects, type GsapApi } from "../lib/effects";

/**
 * Scroll-linked motion for the photographs inside cards.
 *
 * Every card photograph on the page sits in a fixed-aspect box with
 * `overflow-hidden`, which is exactly what a scroll-driven move needs: the frame
 * stays where it is and only the picture inside it drifts. As a card crosses the
 * viewport the photograph eases from a slightly tighter crop down to a looser
 * one while drifting a couple of percent on the cross axis, so the page reads as
 * having depth while the card itself never moves.
 *
 * The element that gets a transform is a `[data-card-photo]` wrapper, never the
 * `<img>`: the hover zoom lives on the image (`transform: scale(1.03)` in
 * index.css), and an inline transform written by GSAP would silently replace
 * it. Two elements, two transforms, both intact.
 *
 * Why the numbers are what they are: `yPercent` reaches ±3%, so the wrapper
 * must always carry at least 6% of overscan or the drift would pull an empty
 * edge into the frame. The tween starts at 1.24 and ends at 1.08 — at the end
 * of the pass that is still 4% of overscan a side, ahead of the 3% drift, so no
 * empty edge can reach the frame at any scroll position.
 *
 * Guarded by `gsap.matchMedia`, not an `if`: readers who ask for reduced motion
 * never get a transform written at all, and the matchMedia handler tears the
 * triggers down again if that preference changes mid-session.
 *
 * `watch` re-runs the effect when the cards are replaced — the product filter
 * mounts a different set of cards, and elements that did not exist when the
 * triggers were built would otherwise never get an animation.
 */
export function useCardPhotoMotion(scope: RefObject<HTMLElement | null>, watch?: unknown) {
  useEffect(() => {
    let cancelled = false;
    let mm: ReturnType<GsapApi["matchMedia"]> | null = null;

    // A photograph already on screen when the libraries land must not visibly
    // jump: the zoom below starts at 1.24, and the markup paints at resting
    // crop, so the start of that tween is written here first — same values, same
    // order gsap writes them — and the handover is invisible.
    const root = scope.current;
    if (root && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      root.querySelectorAll<HTMLElement>("[data-card-photo]").forEach((photo) => {
        if (photo.style.transform) return;
        photo.style.transformOrigin = "50% 45%";
        photo.style.transform = "translate(0px, 3%) scale(1.24)";
      });
    }

    // Fetched after the first paint (src/lib/effects.ts): until then every
    // photograph simply sits at the crop the markup gives it.
    void loadEffects().then(({ gsap }) => {
      if (cancelled) return;
      mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const root = scope.current;
        if (!root) return;

        const photos = gsap.utils.toArray<HTMLElement>("[data-card-photo]", root);

        photos.forEach((photo) => {
          // The card is the trigger, not the photograph: the photo is inside an
          // overflow box, so its own box may be taller than what is shown.
          const card = photo.closest("article") ?? photo.parentElement ?? photo;

          gsap.fromTo(
            photo,
            { scale: 1.24, yPercent: 3, transformOrigin: "50% 45%" },
            {
              scale: 1.08,
              yPercent: -3,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            },
          );
        });
      });
    });

    return () => {
      cancelled = true;
      mm?.revert();
    };
  }, [scope, watch]);
}

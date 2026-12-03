/**
 * The page transition, which is not part of this bundle.
 *
 * The blinds live inline in `index.html` because an arriving page has to be
 * inked before its first paint and a click has to be intercepted even while the
 * app is still downloading. This is the shape of what it puts on the window.
 */
export {};

declare global {
  interface Window {
    zeolfBlinds?: {
      leave: (url: string) => void;
      arrive: () => void;
    };
  }
}

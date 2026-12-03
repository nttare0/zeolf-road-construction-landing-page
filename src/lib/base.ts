/**
 * Absolute-from-root URL for the deployed site.
 *
 * Vite serves and builds this app from "/", so the base is "/" everywhere it
 * ships. Routing lives here rather than in a router library: the site is one
 * HTML shell, and the server returns that shell for any path.
 */
export const BASE = "/";

export const asset = (path: string) => BASE + path.replace(/^\//, "");

/**
 * The page the prerenderer is rendering, for the one place that has no address
 * bar to ask. `scripts/prerender.mjs` sets it before rendering each document and
 * nothing in the browser ever calls it.
 */
let buildPath = "/";

export const setBuildPath = (path: string) => {
  buildPath = path;
};

/** "/products" or "/products/" both resolve to the products page. */
export const currentPath = () => {
  if (typeof window === "undefined") return buildPath;
  const p = window.location.pathname.replace(/\/+$/, "");
  return p === "" ? "/" : p;
};

/**
 * A real navigation: one page, one document, one history entry — through the
 * blinds, which close first and let the next page arrive covered.
 *
 * The transition itself is the document's, not the bundle's (index.html), so
 * this only asks for it; if that script is not there the reader still gets the
 * page, just without the effect.
 */
export const goto = (path: string) => {
  const url = asset(path);
  if (window.zeolfBlinds) window.zeolfBlinds.leave(url);
  else window.location.assign(url);
};

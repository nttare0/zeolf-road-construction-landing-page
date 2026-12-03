import { leaveTo } from "./pageTransition";

/**
 * Absolute-from-root URL for the deployed site.
 *
 * Vite serves and builds this app from "/", so the base is "/" everywhere it
 * ships. Routing lives here rather than in a router library: the site is one
 * HTML shell, and the server returns that shell for any path.
 */
export const BASE = "/";

export const asset = (path: string) => BASE + path.replace(/^\//, "");

/** "/products" or "/products/" both resolve to the products page. */
export const currentPath = () => {
  const p = window.location.pathname.replace(/\/+$/, "");
  return p === "" ? "/" : p;
};

/**
 * A real navigation: one page, one document, one history entry — through the
 * blinds, which close first and let the next page arrive covered. Under reduced
 * motion this is a plain assignment, because the transition is decoration and
 * the navigation is not.
 */
export const goto = (path: string) => {
  leaveTo(asset(path));
};

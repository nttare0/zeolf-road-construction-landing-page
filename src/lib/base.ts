/**
 * Absolute-from-root URL for the deployed site.
 *
 * Vite serves and builds this app from "/", so the base is "/" everywhere it
 * ships. Routing lives here rather than in a router library: the site is one
 * HTML shell, and the server returns that shell for any path.
 */
/** "/products" or "/products/" both resolve to the products page. */
export const currentPath = () => {
  const p = window.location.pathname.replace(/\/+$/, "");
  return p === "" ? "/" : p;
};

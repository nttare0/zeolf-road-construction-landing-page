/**
 * The homepage, rendered to a string on a machine with no window.
 *
 * This is the other half of the boot. `src/main.tsx` mounts the app into an
 * empty `<div id="root">`, which means nothing on the page can paint until the
 * bundle has arrived, parsed and run — measured from a Kigali connection, five
 * seconds of nothing behind the curtain. Building the markup here instead puts
 * the first screen in the document itself: the hero is painted by the browser's
 * own parser, the photographs start downloading at the first byte, and the
 * opening has something to reveal as soon as the stylesheet is in.
 *
 * Only the homepage. `/products` keeps the old boot — its shell is the same
 * document, so a second prerendered page would need a second file, and the
 * catalogue's own filters are the reason a reader is there, not its first
 * paint. `main.tsx` compares the marker with the address and hydrates only
 * where the two agree.
 *
 * Nothing else about the app changes: this file is not in the browser bundle,
 * and every hook it passes through is either a pure render or an effect that
 * never runs on a server.
 */
import { renderToString } from "react-dom/server";
import App from "./App";
import { setBuildPath } from "./lib/base";

export function render(pathname: string): string {
  setBuildPath(pathname);
  return renderToString(<App />);
}

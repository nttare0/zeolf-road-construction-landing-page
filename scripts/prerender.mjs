/**
 * Put the homepage's markup into `dist/index.html`.
 *
 * Runs after both builds: the client build writes the documents, the SSR build
 * (vite.config.ssr.ts) writes `.ssr/entry-server.js`, and this calls that with
 * `/` and splices the result into the empty `#root` the document ships with.
 * The `data-prerendered` marker records which page the markup describes, so
 * `src/main.tsx` can tell a document that matches its address (hydrate it) from
 * one that does not (`/products`, served by the same file — mount as before).
 *
 * A prerender that silently produced nothing would be worse than none at all:
 * the page would look normal in review and lose its first paint in production.
 * So this fails the build if the marker, the markup or the entry is missing.
 *
 * Run from the repo root, after `vite build` and the SSR build:
 *   node scripts/prerender.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const DIST = path.join(ROOT, "dist");
const ENTRY = path.join(ROOT, ".ssr", "entry-server.js");

/** The one page this prerenders. See src/entry-server.tsx for why only one. */
const ROUTE = "/";

const fail = (message) => {
  console.error(`prerender: ${message}`);
  process.exit(1);
};

if (!fs.existsSync(ENTRY)) fail(`no ${path.relative(ROOT, ENTRY)} — run the SSR build first`);

const documentPath = path.join(DIST, "index.html");
if (!fs.existsSync(documentPath)) fail("no dist/index.html — run the client build first");

const { render } = await import(pathToFileURL(ENTRY).href);
const markup = render(ROUTE);

if (!markup || markup.length < 500) fail(`the entry returned ${markup.length} characters`);
// React only ever renders elements; anything else here means the app threw.
if (!markup.startsWith("<")) fail("the entry did not return markup");

const html = fs.readFileSync(documentPath, "utf8");
const slot = '<div id="root"></div>';
if (!html.includes(slot)) fail(`dist/index.html has no ${slot}`);

const out = html.replace(
  slot,
  `<div id="root" data-prerendered="${ROUTE}">${markup}</div>`,
);

fs.writeFileSync(documentPath, out);
console.log(
  `prerender: ${ROUTE} — ${(markup.length / 1024).toFixed(1)} kB of markup, document ${(out.length / 1024).toFixed(1)} kB`,
);

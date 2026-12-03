import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { currentPath } from './lib/base'
import { inkIfShellMissedIt } from './lib/blinds-shell'

// Before React paints anything: if the document in hand is an older shell that
// never inked the curtain, ink it now so the opening still plays. A no-op on a
// current shell.
inkIfShellMissedIt()

/**
 * Hydrate what the build already drew, or mount into an empty document.
 *
 * `dist/index.html` arrives with the homepage's markup in it (see
 * `scripts/prerender.mjs`), which is what lets the reader see the page before
 * this bundle has finished parsing. Adopting that markup has to be a hydration
 * — React takes the existing DOM over instead of wiping it — and hydration
 * only works when the markup describes the page the browser is actually on.
 *
 * It does not always: `/products` is served by the same document through a
 * rewrite, so the marker says `/` while the address says `/products`, and a
 * 404 arrives as `404.html`, which is not prerendered at all. Both of those
 * take the old path — a fresh render into the container, which clears whatever
 * was there first. The marker is compared, not trusted.
 */
const container = document.getElementById('root')!
const tree = (
  <StrictMode>
    <App />
  </StrictMode>
)

if (container.dataset.prerendered === currentPath()) {
  hydrateRoot(container, tree)
} else {
  createRoot(container).render(tree)
}

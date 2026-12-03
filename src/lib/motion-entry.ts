/**
 * Motion, reduced to the two functions the site calls.
 *
 * A dynamic `import("motion")` keeps every export, because a namespace handed
 * to a promise could be read for any of them — 187 kB of the library, most of
 * it React components this page never renders. Naming the two functions here
 * and exporting only those lets the bundler drop the rest: this module is the
 * only thing the deferred fetch ever sees.
 */
import { animate, scroll } from "motion";

export { animate, scroll };

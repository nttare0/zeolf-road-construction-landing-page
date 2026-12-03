/**
 * anime.js, reduced to the two functions the site calls — `animate` for the
 * catalogue's filter, `stagger` for the order the cards arrive in. Same reason
 * as `motion-entry.ts`: a bare dynamic import ships the whole library.
 */
import { animate, stagger } from "animejs";

export { animate, stagger };

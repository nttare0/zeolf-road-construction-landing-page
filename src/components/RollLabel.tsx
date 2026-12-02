import type { ReactNode } from "react";

/**
 * A primary CTA whose label rolls up into a copy of itself on hover.
 *
 * The trick the CTA gallery is full of: on a fine pointer, the visible label
 * slides out of the button and an identical copy slides in behind it. It reads
 * as a button that has acknowledged the pointer, without moving, growing or
 * recolouring anything.
 *
 * The engineering that matters, and the reason this is a component rather than
 * a class on any anchor:
 *
 * - The duplicate is `aria-hidden`, so the accessible name stays the single
 *   real label. A screen reader does not hear the button twice.
 * - The duplicate only exists on a hover-capable, motion-friendly pointer.
 *   `display: none` by default means it never occupies space and never appears
 *   in the accessibility tree on touch, and a reduced-motion reader gets a
 *   button that behaves exactly like a normal one.
 * - The real label stays in the DOM and stays selectable. This is decoration on
 *   top of a working button, not a replacement for one.
 */
export function RollLabel({ children }: { children: ReactNode }) {
  return (
    <>
      <span className="cta-roll__label">{children}</span>
      <span className="cta-roll__ghost" aria-hidden="true">
        {children}
      </span>
    </>
  );
}

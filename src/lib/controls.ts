/**
 * One vocabulary for every control on the site.
 *
 * The gallery that prompted this (cta.gallery) is a catalogue of the ways a
 * button can say "press me": a fill that slides in, a label that rolls over, an
 * arrow that steps forward. Those are worth having — but a site where each
 * button invents its own gesture reads as inconsistent rather than designed.
 *
 * So the patterns live here, and callers pick by role:
 *
 *   cta  — the one action a section wants. Solid blue, label rolls up on hover,
 *          arrow steps diagonally.
 *   cta2 — the secondary action beside it. Quiet ink, chevron steps.
 *   quiet — in-card escalation ("View specs"). Text only; the arrow is the
 *          affordance.
 *
 * Every class here is an addition to the markup's own state, never a
 * replacement. Nothing is hidden, moved or faded in by CSS alone, so the
 * finished state is the document's state: no JS, a blocked stylesheet or a
 * print view still shows every label and every control.
 */

/** The solid primary action. `min-h-11` keeps it at 44px on every width. */
export const cta =
  "btn-press cta-roll inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#0071e3] px-6 text-[15px] font-medium text-white hover:bg-[#0077ed]";

/** The text action beside a primary. Ink, not blue: blue is reserved for one CTA. */
export const cta2 =
  "btn-press group/cta2 inline-flex min-h-11 items-center gap-1.5 rounded-full px-1 text-[15px] font-medium text-[#1d1d1f] hover:text-[#0066cc]";

/** In-card escalation. Text only, arrow steps on hover and on focus. */
export const quiet =
  "btn-press group/quiet inline-flex min-h-11 items-center gap-1 text-[14px] font-medium text-[#0066cc] hover:text-[#0071e3]";

/** Quiet, neutral in-card action ("Order bulk"). Darkens toward ink. */
export const quietMuted =
  "btn-press inline-flex min-h-11 items-center text-[13px] font-medium text-[#6e6e73] transition-colors duration-200 ease-[var(--ease-out)] hover:text-[#1d1d1f]";

/** A whole card that behaves as one target. */
export const cardLink =
  "card-press card-lift group/card relative block overflow-hidden rounded-[28px] bg-[#f5f5f7]";

/** The circular icon button used by the project rail. */
export const iconButton =
  "btn-press inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/10 text-[#1d1d1f] transition-colors duration-200 ease-[var(--ease-out)] hover:border-black/25 hover:bg-[#f5f5f7]";

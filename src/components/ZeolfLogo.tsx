/**
 * The Zeolf lockup: mark, rule, bracket, wordmark.
 *
 * The mark is the supplied drawing, vectorised from its centreline rather than
 * redrawn — the hand-drawn asymmetry is the identity. It is a single path with
 * `currentColor`, so it inherits whatever ink the surrounding surface uses.
 *
 * The lockup is 96x82. It needs roughly 44px of height before the bracket and
 * wordmark stay legible, so the navbar uses the standalone mark below that.
 */
export function ZeolfLockup({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 96 82"
      className={className}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M10.27 4 L86 14.44 L10 57.25 L43.99 21.93 Z"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g stroke="currentColor" strokeLinecap="square">
        <path d="M12 64 L12 80 L84 80 L84 64" strokeWidth="1.5" />
        <path d="M19 66.5 L77 66.5" strokeWidth="1" />
      </g>
      <text
        x="48"
        y="78"
        textAnchor="middle"
        fontFamily="Inter, -apple-system, Helvetica, Arial, sans-serif"
        fontSize="10.5"
        fontWeight="600"
        letterSpacing="1.6"
        fill="currentColor"
      >
        ZEOF
      </text>
    </svg>
  );
}

/** The mark alone, for sizes where the lockup's wordmark would be illegible. */
export function ZeolfMarkOnly({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="6 0 84 60" className={className} fill="none" aria-hidden="true" focusable="false">
      <path
        d="M10.27 4 L86 14.44 L10 57.25 L43.99 21.93 Z"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

import { useRef, type ReactNode } from "react";
import { useHorizontalStrip } from "../hooks/useHorizontalStrip";

/**
 * Holds sections that should travel sideways together — the sheet of paper the
 * sections are laid on. The strip itself carries no styling of its own: on a
 * phone and under reduced motion it is `display: contents`, so its children are
 * the plain sections they were, one after another.
 */
export default function HorizontalStrip({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useHorizontalStrip(ref);

  return (
    <div className="h-strip" ref={ref}>
      <div className="h-strip__track">{children}</div>
    </div>
  );
}

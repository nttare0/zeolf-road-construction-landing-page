import { useEffect, useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "../../hooks/useSmoothScroll";

/**
 * Scroll stack.
 *
 * A column of cards that pin under the header and are covered one at a time as
 * the page scrolls, instead of running as one long list. Used by the product
 * range below 640px, where six full-width cards in a row read as a feed.
 *
 * The pinning is CSS (`position: sticky` on the item, see `.scroll-stack` in
 * index.css); this component only adds the depth — the card being covered
 * scales back and lifts a few pixels, so the stack reads as sheets rather than
 * as a card sliding over a static page.
 *
 * Both halves are guarded: with `prefers-reduced-motion` the items fall back to
 * static flow in CSS and this effect does nothing at all.
 */
export function ScrollStackItem({ children }: { children: ReactNode }) {
  return (
    <div className="scroll-stack__item">
      <div className="scroll-stack__card">{children}</div>
    </div>
  );
}

export default function ScrollStack({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    let frame = 0;
    // Read once: the offset is a constant, and reading a custom property every
    // frame forces a style recalc in the middle of a scroll.
    let pinnedTop = parseFloat(getComputedStyle(root).getPropertyValue("--stack-top")) || 60;

    // The items themselves are looked up every frame rather than cached:
    // changing the category swaps the cards out, and a cached list would
    // animate nodes that are no longer on the page.
    const update = () => {
      frame = 0;
      const items = Array.from(root.querySelectorAll<HTMLElement>(".scroll-stack__item"));

      items.forEach((item, index) => {
        const card = item.firstElementChild as HTMLElement | null;
        const next = items[index + 1];
        if (!card) return;
        if (!next) {
          card.style.transform = "";
          return;
        }
        const height = item.offsetHeight || 1;
        // 0 while the next card is still a full card below, 1 when it has come
        // up level with this one and is covering it.
        const progress = Math.min(Math.max((height + pinnedTop - next.getBoundingClientRect().top) / height, 0), 1);
        const scale = 1 - 0.05 * progress;
        const shift = -10 * progress;
        card.style.transform = progress > 0.001 ? `translateY(${shift.toFixed(2)}px) scale(${scale.toFixed(4)})` : "";
        card.style.opacity = progress > 0.001 ? `${(1 - 0.25 * progress).toFixed(3)}` : "";
      });
    };

    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    const onResize = () => {
      pinnedTop = parseFloat(getComputedStyle(root).getPropertyValue("--stack-top")) || 60;
      schedule();
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={rootRef} className={`scroll-stack ${className}`}>
      {children}
    </div>
  );
}

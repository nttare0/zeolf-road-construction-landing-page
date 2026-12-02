import { nav } from "../config/zeolfConfig";
import { useActiveSection } from "../hooks/useActiveSection";

/**
 * In-page chapter navigation, below the hero.
 *
 * The reference puts a horizontal anchor list under the launch stage and calls
 * it how you move through a long product story. This page is five chapters on
 * one scroll, and until now the only way to cross it was to scroll: the nav bar
 * is a menu for the whole site, not an index of this page.
 *
 * Deliberately unboxed — no card, no pill, no underline. The list sits on the
 * white canvas directly under the hero callout, in the same ink as the body,
 * because a second row of chrome under a hero that already carries a callout
 * would read as two toolbars fighting.
 *
 * The active state is one 1px rule under the current chapter, which is the same
 * fact the nav bar reports with its underline. It is the single place on this
 * page where a hairline is allowed to be a design element rather than a divider.
 *
 * Sticky is off on touch: a 390px screen cannot hold five labels plus the fixed
 * bar without wrapping into two rows that eat a third of the viewport.
 */
export default function SectionNav() {
  const ids = nav.links.map((link) => link.href.replace(/^#/, ""));
  const active = useActiveSection(ids);

  return (
    <nav
      aria-label="On this page"
      className="bg-[#ffffff] px-4 pt-8 sm:px-6 sm:pt-10"
    >
      <ul className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-1">
        {nav.links.map((link) => {
          const current = active === link.href.slice(1);
          return (
            <li key={link.href}>
              <a
                href={link.href}
                aria-current={current ? "true" : undefined}
                className={`btn-press inline-flex min-h-11 items-center border-b-2 pt-0.5 text-[15px] font-medium leading-[25px] tracking-[-0.374px] transition-colors duration-200 ease-[var(--ease-out)] sm:text-[17px] ${
                  current
                    ? "border-[#1d1d1f] text-[#1d1d1f]"
                    : "border-transparent text-[#707070] hover:text-[#1d1d1f]"
                }`}
              >
                {link.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

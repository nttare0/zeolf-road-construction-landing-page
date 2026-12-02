import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { brand, nav } from "../config/zeolfConfig";
import { useActiveSection } from "../hooks/useActiveSection";
import { ZeolfLockup, ZeolfMarkOnly } from "./ZeolfLogo";

/** "#urban-highways" → "urban-highways". The ids the nav points at. */
const sectionIds = (links: typeof nav.links) => links.map((l) => l.href.replace(/^#/, ""));

export default function Navbar({ onQuote }: { onQuote: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Memoised: a fresh array each render would re-subscribe the observer on
  // every scroll-driven state change, which is exactly when it must not.
  const ids = useMemo(() => sectionIds(nav.links), []);
  const active = useActiveSection(ids);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Escape closes the mobile menu and puts focus back on the toggle that opened
  // it, so keyboard users are not dropped at the end of the document.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButtonRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      // Opaque once scrolled. The translucent Apple header (/80 white plus a
      // backdrop blur) degrades into 80%-white over a photograph on any device
      // that does not composite backdrop-filter, which on a mid-range Android
      // is a real share of this site's traffic. The links sit on top of the
      // busiest photography on the page, so this is one place where the solid
      // fill earns its keep; a hairline and a soft shadow do the separating the
      // blur was doing.
      className={`fixed inset-x-0 top-0 z-40 h-12 transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled
          ? "border-b border-black/8 bg-[#ffffff] shadow-[0_1px_12px_-6px_rgba(0,0,0,0.25)]"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-12 max-w-6xl items-center justify-between px-4 sm:px-6" aria-label="Primary">
        {/* The label has to contain the visible wordmark, or the accessible
            name and the on-screen text disagree. */}
        <a href="#top" className="btn-press flex min-h-[44px] items-center text-[#1d1d1f]">
          <span className="sr-only">{brand.name} home</span>
          <ZeolfLockup className="hidden h-[42px] w-auto sm:block" />
          <ZeolfMarkOnly className="h-7 w-auto sm:hidden" />
        </a>

        <ul className="hidden items-center gap-7 md:flex">
          {nav.links.map((link) => (
            <li key={link.href + link.label}>
              <a
                href={link.href}
                // aria-current is the state a screen reader announces; the
                // underline is the same fact for everyone else. One source.
                aria-current={active === link.href.slice(1) ? "true" : undefined}
                className="nav-link tap-link text-[13px] font-normal text-[#1d1d1f]/70 transition-colors duration-200 ease-[var(--ease-out)] hover:text-[#1d1d1f]"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {/* The quote action is the site's one conversion, so it is on screen
              at every width — shortened to "Quote" on a phone rather than
              hidden behind the menu, where a buyer's first screen had nothing
              to tap. The full wording stays for the accessible name. */}
          <button
            type="button"
            onClick={onQuote}
            aria-label={nav.cta.label}
            className="btn-press inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#0071e3] px-3.5 text-[13px] font-medium text-white hover:bg-[#0077ed] sm:px-4"
          >
            <span aria-hidden="true" className="sm:hidden">
              Quote
            </span>
            <span aria-hidden="true" className="hidden sm:inline">
              {nav.cta.label}
            </span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="btn-press inline-flex h-11 w-11 items-center justify-center rounded-full text-[#1d1d1f] md:hidden"
            ref={menuButtonRef}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {/* Opaque, not /95 + blur. Where backdrop-filter does not run — a phone
          with no GPU compositing, an older Android WebView — 5% transparency
          over a photograph is unreadable: page headlines showed straight
          through the menu on a 390px screen. The blur is an enhancement, and an
          enhancement must not be what makes the text legible. */}
      {open && (
        <div className="border-b border-black/8 bg-[#ffffff] px-4 pb-4 pt-2 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.35)] md:hidden">
          <ul className="flex flex-col">
            {nav.links.map((link) => (
              <li key={link.href + link.label}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={active === link.href.slice(1) ? "true" : undefined}
                  className={`flex min-h-11 items-center justify-between gap-3 text-[15px] transition-colors duration-200 ease-[var(--ease-out)] ${
                    active === link.href.slice(1) ? "font-medium text-[#1d1d1f]" : "text-[#1d1d1f]/80"
                  }`}
                >
                  {link.label}
                  {active === link.href.slice(1) ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0071e3]" aria-hidden="true" />
                  ) : null}
                </a>
              </li>
            ))}
            <li className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onQuote();
                }}
                className="btn-press flex min-h-11 w-full items-center justify-center rounded-full bg-[#0071e3] px-4 text-[15px] font-medium text-white"
              >
                {nav.cta.label}
              </button>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}

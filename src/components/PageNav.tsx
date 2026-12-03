import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Menu, X } from "lucide-react";
import { brand, nav } from "../config/zeolfConfig";
import { asset } from "../lib/base";
import { ZeolfLockup, ZeolfMarkOnly } from "./ZeolfLogo";

/**
 * The site's header, on a page that is not the homepage.
 *
 * /products is a document of its own, so the homepage's fixed header could not
 * be reused as it stood: its links are in-page anchors ("#projects") which do
 * not exist in this document, and its scroll-spy has nothing to watch. This
 * version carries the same four links — pointing back at the homepage sections
 * they name, prefixed with "/" — plus three things the page needs and did not
 * have:
 *
 *   - Products marked as the current page, so the header says where you are;
 *   - the quote action, which the old two-item strip had no room for and which
 *     is the site's one conversion;
 *   - a labelled way back, in the bar and again at the top of the menu.
 *
 * The old header was a logo and one "Back to main site" link, and that was the
 * whole navigation. Four links is what the rest of the site offers; arriving
 * here should not feel like being handed a catalogue with the door shut.
 */
export default function PageNav({
  onQuote,
  activePage,
}: {
  onQuote: () => void;
  /**
   * Which nav entry is "here". Omitted on a page the nav does not contain —
   * a 404 is not a section, and marking Products current there would tell a
   * screen reader the reader had arrived somewhere they had not.
   */
  activePage?: "products";
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Escape closes the menu and returns focus to the button that opened it, so
  // a keyboard user is not left at the bottom of the document.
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

  /**
   * Every link in this header is absolute. "Products" names the catalogue page
   * itself, so on this page it goes to the catalogue rather than reloading the
   * top; the other three are sections of the homepage, in another document.
   */
  const links = nav.links.map((link) => {
    if (link.href.startsWith("#")) {
      return { label: link.label, href: `${asset("/")}${link.href}`, current: false };
    }
    const here = activePage === "products" && link.href.startsWith("/products");
    return {
      label: link.label,
      href: `${asset(link.href)}${here ? "#catalogue" : ""}`,
      current: here,
    };
  });

  return (
    <header
      // Opaque, always. The homepage header can be transparent because it sits
      // over a full-bleed photograph; here it sits over white paper, where a
      // translucent bar would only be a smudge of the table underneath.
      className={`sticky top-0 z-40 h-12 border-b bg-[#ffffff] transition-shadow duration-300 ${
        scrolled ? "border-black/8 shadow-[0_1px_12px_-8px_rgba(0,0,0,0.3)]" : "border-black/8"
      }`}
    >
      <nav className="mx-auto flex h-12 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6" aria-label="Primary">
        {/* The label contains the visible wordmark, so the accessible name and
            the on-screen text agree. */}
        <a href={asset("/")} className="btn-press flex min-h-[44px] shrink-0 items-center text-[#1d1d1f]">
          <span className="sr-only">{brand.name} home</span>
          <ZeolfLockup className="hidden h-[42px] w-auto sm:block" />
          <ZeolfMarkOnly className="h-7 w-auto sm:hidden" />
        </a>

        <ul className="hidden items-center gap-6 lg:flex">
          {links.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                aria-current={link.current ? "page" : undefined}
                className={`nav-link tap-link text-[13px] transition-colors duration-200 ease-[var(--ease-out)] ${
                  link.current ? "font-medium text-[#1d1d1f]" : "text-[#1d1d1f]/70 hover:text-[#1d1d1f]"
                }`}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1.5">
          {/* Back to the site you came from, in the bar rather than only in the
              menu: on a page reached from the homepage, one tap should undo the
              step. Labelled at xl, icon at lg, and never wider than 44px. */}
          <a
            href={asset("/")}
            className="btn-press inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-2 text-[13px] text-[#1d1d1f]/75 transition-colors duration-200 ease-[var(--ease-out)] hover:text-[#1d1d1f]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline">Main site</span>
            <span className="sr-only xl:hidden">Back to the main site</span>
          </a>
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
            className="btn-press inline-flex h-11 w-11 items-center justify-center rounded-full text-[#1d1d1f] lg:hidden"
            ref={menuButtonRef}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-b border-black/8 bg-[#ffffff] px-4 pb-4 pt-1 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.35)] lg:hidden sm:px-6">
          <ul className="flex flex-col">
            {links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={link.current ? "page" : undefined}
                  className={`flex min-h-11 items-center justify-between gap-3 border-b border-black/[0.06] text-[15px] ${
                    link.current ? "font-medium text-[#1d1d1f]" : "text-[#1d1d1f]/85"
                  }`}
                >
                  {link.label}
                  {link.current ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0071e3]" aria-hidden="true" />
                  ) : null}
                </a>
              </li>
            ))}
            {/* The way back, given a row of its own at the end of the menu —
                the place a reader who has decided this is not the page they
                wanted will look. */}
            <li>
              <a
                href={asset("/")}
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center gap-2 text-[15px] text-[#0066cc]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to the main site
              </a>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}

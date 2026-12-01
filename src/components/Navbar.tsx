import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { brand, nav } from "../config/zeolfConfig";
import { ZeolfLockup, ZeolfMarkOnly } from "./ZeolfLogo";

export default function Navbar({ onQuote }: { onQuote: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 h-12 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled
          ? "border-b border-black/8 bg-[#ffffff]/80 backdrop-blur-xl"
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
                className="tap-link link-draw text-[13px] font-normal text-[#1d1d1f]/80 transition-colors hover:text-[#1d1d1f]"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onQuote}
            className="btn-press hidden min-h-[44px] items-center gap-1.5 rounded-full bg-[#0071e3] px-4 text-[13px] font-medium text-white hover:bg-[#0077ed] sm:inline-flex"
          >
            {nav.cta.label}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="btn-press inline-flex h-11 w-11 items-center justify-center rounded-full text-[#1d1d1f] md:hidden"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-b border-black/8 bg-[#ffffff]/95 px-4 pb-4 pt-2 backdrop-blur-xl md:hidden">
          <ul className="flex flex-col">
            {nav.links.map((link) => (
              <li key={link.href + link.label}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block py-2.5 text-[15px] text-[#1d1d1f]"
                >
                  {link.label}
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
                className="btn-press w-full rounded-full bg-[#0071e3] px-4 py-2.5 text-[15px] font-medium text-white"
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

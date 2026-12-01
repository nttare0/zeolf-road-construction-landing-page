import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { brand, nav } from "../config/zeolfConfig";

function ZeolfMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="30" height="30" rx="8" fill="#1d1d1f" />
      <path d="M9 11h14v3.2H12.6l7.9 8.2v-3.4H9v-3.2h10.4l-7.9-8.2v3.4H9z" fill="#fbfbfd" />
      <rect x="22.5" y="21" width="3.5" height="3.5" rx="1" fill="#0071e3" />
    </svg>
  );
}

export default function Navbar({ onQuote }: { onQuote: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Reads scrollY only — no layout reads — and hides on the way down so the
    // page gets its full height back on long scrolls. Any upward intent brings
    // it straight back.
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      const goingDown = y > last;
      setHidden(goingDown && y > 240);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 h-12 transition-[transform,background-color,border-color,backdrop-filter] duration-300 ease-[var(--ease-out)] ${
        open ? "translate-y-0" : hidden ? "-translate-y-full" : "translate-y-0"
      } ${
        scrolled
          ? "border-b border-black/8 bg-[#fbfbfd]/80 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-12 max-w-6xl items-center justify-between px-4 sm:px-6" aria-label="Primary">
        <a href="#top" className="btn-press flex items-center gap-2" aria-label="Zeolf home">
          <ZeolfMark className="h-6 w-6" />
          <span className="display-tight-sm text-[17px] font-semibold tracking-tight text-[#1d1d1f]">
            {brand.name}
          </span>
        </a>

        <ul className="hidden items-center gap-7 md:flex">
          {nav.links.map((link) => (
            <li key={link.href + link.label}>
              <a
                href={link.href}
                className="link-draw text-[13px] font-normal text-[#1d1d1f]/80 transition-colors hover:text-[#1d1d1f]"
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
            className="btn-press hidden items-center gap-1.5 rounded-full bg-[#0071e3] px-4 py-1.5 text-[13px] font-medium text-white hover:bg-[#0077ed] sm:inline-flex"
          >
            {nav.cta.label}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-full text-[#1d1d1f] md:hidden"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="menu-in border-b border-black/8 bg-[#fbfbfd]/95 px-4 pb-4 pt-2 backdrop-blur-xl md:hidden">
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

import { brand, companyLine, footerColumns } from "../config/zeolfConfig";
import { useScrollReveal } from "../hooks/useScrollReveal";

/**
 * Footer.
 *
 * Headings were 13px semibold against 13px regular links in the same grey, so
 * four columns read as one undifferentiated mass. Headings are now 11px
 * uppercase with tracking, which is a different *kind* of type rather than a
 * heavier version of the same thing.
 *
 * The legal block is a single aligned row instead of two paragraphs straddling
 * a floating button: entity line left, copyright right, on one baseline.
 */
const REVEAL = [{ selector: "footer .reveal-heading", y: 14, stagger: 0.05 }];

export default function Footer({ onQuote, closing = true }: { onQuote: () => void; closing?: boolean }) {
  useScrollReveal(REVEAL);
  // Every href in footerColumns is absolute from the root ("/#projects",
  // "/products#hma-polymer"), so the same footer works on the homepage and on
  // /products. It used to build hrefs from the link label, which produced
  // "/#Urban Highways" — 16 footer links that could never resolve.
  return (
    <footer className="bg-[#f5f5f7] px-4 pb-10 pt-14 sm:px-6">
      <div className="mx-auto max-w-6xl">
        {/* Closing CTA: the last thing on the page earns one clear action,
            unless the page already asked. */}
        {closing ? (
          <div className="flex flex-col gap-5 border-t border-black/8 pt-12 sm:flex-row sm:items-center sm:justify-between">
            <p className="reveal-heading display-tight max-w-md text-[24px] font-semibold leading-tight text-[#1d1d1f] sm:text-[28px]">
              Building the next corridor?
            </p>
            <button
              type="button"
              onClick={onQuote}
              className="btn-press inline-flex w-fit items-center gap-2 rounded-full bg-[#0071e3] px-6 py-3 text-[15px] font-medium text-white hover:bg-[#0077ed]"
            >
              Request a Quote
            </button>
          </div>
        ) : null}

        <div className="mt-14 grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4">
          {footerColumns.map((column) => (
            <nav key={column.heading} aria-label={column.heading}>
              <h3 className="reveal-heading text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6e6e73]">
                {column.heading}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className="tap-row-link link-draw text-[13px] text-[#1d1d1f]/80 hover:text-[#1d1d1f]">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-black/8 pt-6 sm:flex-row sm:items-baseline sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-[12px] leading-relaxed text-[#6e6e73]">{companyLine}</p>
            {/* One row of real contact details. These used to be placeholders
                that nobody could reach: hello@zeolf.example and a dummy phone
                number. An address you cannot write to is worse than none. */}
            <address id="contact" className="mt-3 scroll-mt-24 flex flex-col gap-1 text-[12px] not-italic leading-relaxed text-[#6e6e73] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4">
              <a href={`mailto:${brand.email}`} className="tap-row-link link-draw hover:text-[#1d1d1f]">
                {brand.email}
              </a>
              <a href={`tel:${brand.phone}`} className="tap-row-link tnum link-draw hover:text-[#1d1d1f]">
                {brand.phoneDisplay}
              </a>
              <span>{brand.address}</span>
            </address>
          </div>
          <p className="shrink-0 text-[12px] text-[#6e6e73]">
            © {new Date().getFullYear()} {brand.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

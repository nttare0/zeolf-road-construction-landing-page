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

export default function Footer() {
  useScrollReveal(REVEAL);
  // Every href in footerColumns is absolute from the root ("/#projects",
  // "/products#hma-polymer"), so the same footer works on the homepage and on
  // /products. It used to build hrefs from the link label, which produced
  // "/#<link label>" — 16 footer links that could never resolve.
  return (
    <footer className="relative z-10 bg-[#f5f5f7] px-4 pb-10 pt-14 sm:px-6">
      <div className="mx-auto max-w-6xl">
        {/* No closing banner here. "Need a price on a load?" plus its blue
            Request a Quote button was the third instance of the same action on
            the homepage: the header pill, this band, and the text link in the
            company column all asked for the same click. The header one is on
            screen at every scroll position, so it is the one that stayed. */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 border-t border-black/8 pt-10 md:grid-cols-4">
          {footerColumns.map((column) => (
            <nav key={column.heading} aria-label={column.heading}>
              {/* h2, not h3. These four are top-level sections of the footer,
                  and on a page with no h2 of its own — the 404 — an h3 after an
                  h1 skips a level. axe flags exactly that, and it was the only
                  violation left on the site. */}
              <h2 className="reveal-heading text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6e6e73]">
                {column.heading}
              </h2>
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
          <div className="flex shrink-0 flex-col items-end gap-2">
            {/* Text, not a row of icons: three logo marks at 12px are guesses
                at what they mean, and this footer is set in words. `rel="me"`
                links the profiles to each other as the same organisation. */}
            <ul className="flex items-center gap-4">
              {brand.social.map((account) => (
                <li key={account.label}>
                  <a
                    href={account.href}
                    target="_blank"
                    rel="me noopener noreferrer"
                    aria-label={`${brand.name} on ${account.label} (opens in a new tab)`}
                    className="tap-row-link link-draw text-[12px] text-[#6e6e73] hover:text-[#1d1d1f]"
                  >
                    {account.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-[12px] text-[#6e6e73]">
              © {new Date().getFullYear()} {brand.name}. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

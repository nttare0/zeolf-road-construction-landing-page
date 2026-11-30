import { brand, footerColumns, photoCredits } from "../config/zeolfConfig";

export default function Footer({ onQuote }: { onQuote: () => void }) {
  return (
    <footer className="bg-[#f5f5f7] px-4 pb-10 pt-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-2 gap-10 border-t border-black/8 pt-12 md:grid-cols-4">
          {footerColumns.map((column) => (
            <nav key={column.heading} aria-label={column.heading}>
              <h3 className="text-[13px] font-semibold text-[#1d1d1f]">{column.heading}</h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link}>
                    <a href="#top" className="link-draw text-[13px] text-[#656565] hover:text-[#1d1d1f]">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-black/8 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] text-[#656565]">
            Copyright © {new Date().getFullYear()} {brand.name}. All rights reserved. · {brand.address}
          </p>
          <button
            type="button"
            onClick={onQuote}
            className="btn-press w-fit rounded-full bg-[#0071e3] px-5 py-2 text-[13px] font-medium text-white hover:bg-[#0077ed]"
          >
            Request a Quote
          </button>
        </div>
        <p className="mt-6 text-[12px] leading-relaxed text-[#acacac]">{photoCredits}</p>
      </div>
    </footer>
  );
}

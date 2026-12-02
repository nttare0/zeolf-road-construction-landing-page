import { ArrowLeft, ArrowRight } from "lucide-react";
import { ZeolfLockup } from "../components/ZeolfLogo";
import SiteFooter from "../components/SiteFooter";
import { asset } from "../lib/base";

/**
 * The page for a URL this site does not have.
 *
 * Two things make this more than a decorative screen:
 *
 * 1. It is served as a real 404. Vercel answers any unmatched path with
 *    `dist/404.html` and an actual 404 status, so search engines drop dead URLs
 *    instead of indexing a nice-looking page that claims to exist. A client-side
 *    route alone can only return 200 — a soft 404, which is the one thing worse
 *    than no page at all.
 * 2. It still works in the browser. The same bundle runs here, sees a path it
 *    does not know, and renders this. That is what `vite preview` and local dev
 *    hit, where there is no static host to pick the file.
 *
 * The copy names the likely causes rather than apologising: a link that has
 * moved, a typo, or a product page that never existed. Then it offers the three
 * places people actually wanted.
 */
export default function NotFoundPage({ onQuote }: { onQuote: () => void }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#ffffff] text-[#1d1d1f]">
      <header className="border-b border-black/8">
        <div className="mx-auto flex h-12 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a href={asset("/")} className="btn-press flex min-h-[44px] items-center text-[#1d1d1f]">
            <span className="sr-only">Zeolf home</span>
            <ZeolfLockup className="h-[42px] w-auto" />
          </a>
          <button
            type="button"
            onClick={onQuote}
            className="btn-press inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#0071e3] px-4 text-[13px] font-medium text-white hover:bg-[#0077ed]"
          >
            Request a Quote
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <main className="flex-1 px-4 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col justify-center py-16 sm:py-24">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#707070]">
            Error 404
          </p>

          <div className="mt-6">
            <div className="max-w-[54ch]">
              <h1 className="display-tight text-[40px] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[64px]">
                This road goes nowhere.
              </h1>
              <p className="mt-5 max-w-[54ch] text-[17px] leading-relaxed text-[#707070]">
                The page you asked for isn&rsquo;t here. The link may have moved, the address may
                have a typo in it, or the page may never have existed.
              </p>
            </div>
            {/* No watermark numeral. A 120px "404" in a light grey is the
                obvious decoration here, but it cannot be both faint enough to
                sit behind the page and dark enough to pass a contrast audit,
                and two tries proved it: #e6e6e8 failed at 1.2:1, #8e8e93 passed
                but read as a second headline. The eyebrow already says 404. */}
          </div>

          <div className="mt-10 grid gap-3 border-t border-black/8 pt-8 sm:grid-cols-3">
            <a
              href={asset("/")}
              className="notfound-card group/card flex flex-col gap-1 rounded-[20px] border border-black/8 p-5 transition-colors duration-200 ease-[var(--ease-out)] hover:border-black/20 hover:bg-[#f5f5f7]"
            >
              <span className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#0066cc]">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to the main site
              </span>
              <span className="text-[13px] leading-relaxed text-[#707070]">
                What Zeolf builds, and the three divisions that build it.
              </span>
            </a>

            <a
              href={asset("/products")}
              className="notfound-card group/card flex flex-col gap-1 rounded-[20px] border border-black/8 p-5 transition-colors duration-200 ease-[var(--ease-out)] hover:border-black/20 hover:bg-[#f5f5f7]"
            >
              <span className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#0066cc]">
                The product catalogue
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-[13px] leading-relaxed text-[#707070]">
                Specs, grades and delivery terms for all five lines.
              </span>
            </a>

            <a
              href={asset("/#contact")}
              className="notfound-card group/card flex flex-col gap-1 rounded-[20px] border border-black/8 p-5 transition-colors duration-200 ease-[var(--ease-out)] hover:border-black/20 hover:bg-[#f5f5f7]"
            >
              <span className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#0066cc]">
                Talk to us
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-[13px] leading-relaxed text-[#707070]">
                Kigali, Kicukiro. Or call and ask for the estimating team.
              </span>
            </a>
          </div>

          <p className="mt-8 max-w-[60ch] text-[13px] leading-relaxed text-[#707070]">
            Followed a link from this site to get here? Tell us at{" "}
            <a
              href="mailto:consult@zeolf.com"
              className="link-draw text-[#0066cc] underline underline-offset-4 hover:text-[#0071e3]"
            >
              consult@zeolf.com
            </a>{" "}
            and we&rsquo;ll fix it.
          </p>
        </div>
      </main>

      <SiteFooter onQuote={onQuote} closing={false} />
    </div>
  );
}

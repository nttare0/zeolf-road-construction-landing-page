import { ArrowRight, ChevronRight } from "lucide-react";
import BlurText from "./reactbits/BlurText";
import { brand, productCategories, products } from "../config/zeolfConfig";
import { cta, cta2 } from "../lib/controls";
import { RollLabel } from "./RollLabel";

export default function Hero() {
  return (
    <section
      id="top"
      // The gallery stage. Apple's launch hero is white, centred and contained —
      // the product render is the event and the type sits quietly above it. The
      // old hero was left-aligned and full-bleed, which read as an agency site
      // opening on a photograph. This is a supplier opening on its range.
      className="bg-[#ffffff] pt-24 sm:pt-28 lg:pt-32"
    >
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <p className="font-[family-name:var(--font-sf-pro-display)] text-[21px] font-semibold leading-none tracking-[0.231px] text-[#1d1d1f]">
          Zeolf · {brand.region}
        </p>

        <BlurText
          as="h1"
          text={brand.heroHeadline}
          // 80px/600 at 84px line height and -1.2px tracking, per the reference.
          // Below sm it steps down but keeps the tight leading: the point of the
          // treatment is that the biggest type feels compact, not promotional.
          className="mx-auto mt-5 max-w-[15ch] text-balance text-[44px] font-semibold leading-[0.94] tracking-[-0.8px] text-[#1d1d1f] sm:text-[80px] sm:leading-[84px] sm:tracking-[-1.2px]"
          animateBy="words"
          direction="top"
          trigger="load"
          blur={6}
          distance={18}
          stepDuration={0.38}
        />

        <p className="mx-auto mt-6 max-w-[46ch] text-[17px] leading-[1.47] tracking-[-0.374px] text-[#707070] sm:text-[19px]">
          {brand.heroSub}
        </p>
      </div>

      {/*
        The callout, in flow on the white canvas. One blue action on the page,
        and it lives here — not beside the headline. Two filled pills above the
        fold is two primary actions, which is the thing the reference is careful
        not to do.

        The full-bleed photograph that used to run between the type and this card
        is gone. With nothing left to float over, the card sits in flow: white on
        white, with the hairline edge doing the separating.
      */}
      <div className="relative mx-auto mt-10 flex justify-center px-4 sm:mt-14">
        <div className="w-full max-w-md rounded-[28px] bg-[#ffffff] p-[28px] text-left ring-1 ring-[#d6d6d6]">
          <p className="font-[family-name:var(--font-sf-pro-display)] text-[14px] font-semibold leading-[1.21] text-[#1d1d1f]">
            {products.length} product lines · {productCategories.length - 1} categories
          </p>
          <p className="mt-1.5 text-[12px] leading-[1.33] tracking-[-0.12px] text-[#707070]">
            Priced on volume and distance from Kicukiro. Quoted within one working day.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <a
              href={brand.heroPrimaryCta.href}
              className={`${cta} min-h-9 rounded-full px-4 text-[12px] tracking-[-0.12px]`}
            >
              <RollLabel>
                {brand.heroPrimaryCta.label}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </RollLabel>
            </a>
            <a href={brand.heroSecondaryCta.href} className={`${cta2} quiet-step min-h-9 text-[12px]`}>
              {brand.heroSecondaryCta.label}
              <ChevronRight className="quiet-step__arrow h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

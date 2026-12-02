import BlurText from "./reactbits/BlurText";
import { brand } from "../config/zeolfConfig";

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

        {/* No callout under the type: the hero is the statement, and the one
            blue action lives in the nav bar and again at the bottom of the
            page. The photograph that used to sit between the two is gone too. */}
        <p className="mx-auto mt-6 max-w-[46ch] text-[17px] leading-[1.47] tracking-[-0.374px] text-[#707070] sm:text-[19px]">
          {brand.heroSub}
        </p>
      </div>
    </section>
  );
}

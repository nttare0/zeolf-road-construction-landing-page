import BlurText from "./reactbits/BlurText";
import { brand } from "../config/zeolfConfig";

export default function Hero() {
  return (
    <section
      id="top"
      // The gallery stage, now a full first screen: the type sits in the middle
      // of a tall white field and everything starts from the left margin, so the
      // page opens on a statement rather than a centred poster. Height is in
      // svh, so a phone's collapsing browser chrome does not push the chapter
      // nav up into the headline.
      className="flex min-h-[88svh] items-center bg-[#ffffff] pb-14 pt-24 sm:min-h-[92svh] sm:pb-16 sm:pt-28 lg:pt-32"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <BlurText
          as="h1"
          text={brand.heroHeadline}
          // 80px/600 at 84px line height and -1.2px tracking, per the reference.
          // Below sm it steps down but keeps the tight leading: the point of the
          // treatment is that the biggest type feels compact, not promotional.
          // The measure is set in em, between the width of "Every Horizon." and
          // "Connecting Every", so the line always breaks after the first word:
          // "Connecting / Every Horizon." reads as written; "Connecting Every /
          // Horizon." leaves the verb stranded.
          className="max-w-[8.75em] text-left text-[44px] font-semibold leading-[0.94] tracking-[-0.8px] text-[#1d1d1f] sm:text-[80px] sm:leading-[84px] sm:tracking-[-1.2px]"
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
        <p className="mt-6 max-w-[52ch] text-left text-[17px] leading-[1.47] tracking-[-0.374px] text-[#707070] sm:text-[19px]">
          {brand.heroSub}
        </p>
      </div>
    </section>
  );
}

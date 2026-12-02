import BlurText from "./reactbits/BlurText";
import { brand } from "../config/zeolfConfig";
import { responsiveSrc, responsiveSrcSet } from "../lib/images";

export default function Hero() {
  return (
    <section
      id="top"
      // The first screen: the statement on the left, and beside it one
      // photograph of the work the statement is about. Height is in svh, so a
      // phone's collapsing browser chrome does not push the chapter nav up into
      // the headline.
      className="flex min-h-[88svh] items-center bg-[#ffffff] pb-14 pt-24 sm:min-h-[92svh] sm:pb-16 sm:pt-28 lg:pt-32"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-6">
            <BlurText
              as="h1"
              text={brand.heroHeadline}
              // 80px/600 at 84px line height and -1.2px tracking, per the
              // reference. Below sm it steps down but keeps the tight leading:
              // the point of the treatment is that the biggest type feels
              // compact, not promotional. The measure is set in em, between the
              // width of "Every Horizon." and "Connecting Every", so the line
              // always breaks after the first word: "Connecting / Every
              // Horizon." reads as written; "Connecting Every / Horizon."
              // leaves the verb stranded.
              className="max-w-[8.75em] text-left text-[44px] font-semibold leading-[0.94] tracking-[-0.8px] text-[#1d1d1f] sm:text-[80px] sm:leading-[84px] sm:tracking-[-1.2px]"
              animateBy="words"
              direction="top"
              trigger="load"
              blur={6}
              distance={18}
              stepDuration={0.38}
            />

            <p className="mt-6 max-w-[52ch] text-left text-[17px] leading-[1.47] tracking-[-0.374px] text-[#707070] sm:text-[19px]">
              {brand.heroSub}
            </p>
          </div>

          {/*
            The photograph is the evidence for the sentence beside it: a road
            held at formation level, graded and lime-stabilised, with the kerb
            already in — the stage most builders do not photograph.

            It is the largest image on the page and therefore the first thing
            the browser should fetch, so it is never lazy, and its intrinsic
            size is declared so the column does not jump when it lands.

            On a phone it sits under the copy at 4:3 rather than 4:5: a portrait
            frame there would push the sub-head onto a second scroll.
          */}
          <figure className="mt-10 sm:mt-12 lg:col-span-6 lg:mt-0">
            <img
              src={responsiveSrc("/images/hero-subgrade.jpg")}
              srcSet={responsiveSrcSet("/images/hero-subgrade.jpg")}
              sizes="(min-width: 1024px) 552px, 100vw"
              width={810}
              height={1080}
              alt="A lime-stabilised road at formation level running between white houses, kerbs already set"
              fetchPriority="high"
              decoding="async"
              className="h-[min(34svh,300px)] w-full rounded-[20px] object-cover object-[50%_32%] sm:h-[min(38svh,380px)] lg:h-[min(62svh,560px)] lg:object-[50%_26%]"
            />
          </figure>
        </div>
      </div>
    </section>
  );
}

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
            Two photographs, two stages of the same street: the laterite brought
            to line and level, and the same road with its lime-stabilised
            subgrade already bladed and sealed between the kerbs. The pair is
            the claim — subgrade to finished surface — shown rather than
            asserted.

            The tall frame is the evidence and the largest image on the page, so
            it is fetched with priority, never lazily, with its intrinsic size
            declared so the column does not shift when it lands. The small frame
            is the second beat: it is lazy, sits against the tall one, and
            carries a white ring so the two crops never touch.

            On a phone both sit under the copy, the tall one at 4:3 in the flow
            and the small one tucked against its corner, so the headline, the
            sentence and both pictures still land on the first screen.
          */}
          <figure className="relative mt-10 sm:mt-12 lg:col-span-6 lg:mt-0">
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
            <img
              src={responsiveSrc("/images/hero-formation.jpg")}
              srcSet={responsiveSrcSet("/images/hero-formation.jpg")}
              sizes="(min-width: 1024px) 200px, 38vw"
              width={960}
              height={1280}
              alt="Laterite brought to formation level between white houses, before any surface is laid"
              loading="lazy"
              decoding="async"
              className="absolute -bottom-4 -left-1 h-[122px] w-[44%] max-w-[220px] rounded-[14px] object-cover object-[50%_40%] ring-[5px] ring-white sm:-bottom-7 sm:-left-2 sm:h-[150px] sm:max-w-[240px] lg:-bottom-8 lg:-left-8 lg:h-[190px] lg:max-w-none lg:w-[40%]"
            />
          </figure>
        </div>
      </div>
    </section>
  );
}

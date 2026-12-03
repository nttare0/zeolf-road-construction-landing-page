import { useMemo } from "react";
import { useScrollReveal } from "../hooks/useScrollReveal";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { asset } from "../lib/base";
import AccordionGallery, { type AccordionGalleryItem } from "./reactbits/AccordionGallery";

/**
 * What we build with it.
 *
 * The portfolio used to be a row of cards: a photograph, a paragraph and three
 * bullet points per division. On a page whose whole argument is that the same
 * crew does all of it, five sites seen side by side say that faster than any
 * card copy — so the section is now one accordion gallery, and the divisions it
 * shows are the ones this company actually photographs.
 *
 * Every panel links into the part of the site that explains it: the catalogue,
 * the cross-section that names each layer, the built work.
 */
const REVEAL = [{ selector: "#divisions .reveal-heading", y: 20 }];

export default function Divisions() {
  // Horizontal strips need room: below 1024 the closed panels get so narrow
  // that a two-word label wraps out of its own frame, so they stack instead.
  const stacked = useMediaQuery("(max-width: 1023px)");
  const wide = useMediaQuery("(min-width: 1280px)");
  // Rebuilt when the layout swaps: the panels are a strip on a desktop and a
  // stack on a phone, and the heading above them moves with that. The swap
  // happens once, after hydration (see useMediaQuery), so without this the one
  // reveal would be measured against the composition nobody is looking at.
  useScrollReveal(REVEAL, `${stacked ? "stacked" : "strip"}|${wide ? "wide" : "narrow"}`);

  const items = useMemo<AccordionGalleryItem[]>(
    () => [
      {
        // The photograph is an asphalt hardstand meeting block paving, not a
        // highway. The label says what is in the frame and what the panel links
        // to: the asphalt range.
        image: "/images/urban-highway.webp",
        label: "Asphalt works",
        alt: "New asphalt hardstand meeting hexagonal block paving at a flush edge",
        link: `${asset("/products")}?category=Asphalt#catalogue`,
      },
      {
        image: "/images/rural-feeder.webp",
        label: "Rural feeders",
        alt: "Laterite road formation between a precast kerb and a garden wall, green hills beyond",
        link: `${asset("/products")}?category=Chemicals%20%26%20Fuels#catalogue`,
      },
      {
        image: "/images/grader.webp",
        label: "Earthworks",
        alt: "Crew levelling a laterite formation by hand before the base course",
        link: `${asset("/products")}#catalogue`,
      },
      {
        image: "/images/project-formation.webp",
        label: "Road formation",
        alt: "Residential road brought to formation level between precast kerbs",
        link: `${asset("/")}#projects`,
      },
      {
        image: "/images/project-lime-subgrade.webp",
        label: "Subgrade stabilisation",
        alt: "Laterite subgrade being scarified and dressed with lime ahead of compaction",
        link: `${asset("/")}#anatomy`,
      },
    ],
    [],
  );

  return (
    <section id="divisions" className="bg-[#f5f5f7] px-4 py-16 sm:px-6 sm:py-[90px]">
      <div className="mx-auto max-w-6xl">
        <h2 className="reveal-heading display-tight max-w-2xl text-[36px] font-semibold leading-[1.08] text-[#1d1d1f] sm:text-[52px]">
          What we build with it
        </h2>
        <p className="mt-4 max-w-xl text-[17px] leading-[1.6] text-[#707070]">
          One standard, from subgrade to finished surface: rural feeder roads, asphalt surfacing and the
          earthworks under both, plus the complex materials all of it is built from. The same crews build
          every part of it.
        </p>
      </div>

      <div className={`mx-auto mt-10 sm:mt-12 ${stacked ? "max-w-[520px]" : "max-w-6xl"}`}>
        <AccordionGallery
          items={items}
          defaultIndex={1}
          expandRatio={stacked || wide ? 0.46 : 0.4}
          trigger={stacked ? "click" : "hover"}
          accentColor="#0071e3"
          overlayColor="#1d1d1f"
          textColor="#ffffff"
          grayscale
          showLabels
          duration={0.6}
          ease="power3.out"
          parallax={0.5}
          tilt={6}
          stagger={0.05}
          height={stacked ? 520 : 460}
          gap={10}
          radius={20}
          orientation={stacked ? "vertical" : "horizontal"}
        />
        {/* One line under the strip: the panels open on hover or focus, and
            nothing on the photograph says so. The wording follows the device,
            because on a phone there is no hover to discover. */}
        <p className="mt-4 text-[13px] leading-relaxed text-[#707070]">
          {stacked
            ? "Tap a panel to open it, then tap it again to go where it points."
            : "Hover or focus a panel to open it; select it to see the work behind it."}
        </p>
      </div>
    </section>
  );
}

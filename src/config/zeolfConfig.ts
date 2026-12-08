/**
 * Zeolf — single source of truth for all company info, products and metrics.
 * Edit everything here; components read from this file only.
 * Region context: Rwanda & East Africa — metric units (km, tons, mm, MPa).
 */

export const brand = {
  name: "Zeolf",
  legalName: "Zeolf",
  tagline: "Connecting Every Horizon.",
  focus: ["Construction", "Industrial Minerals", "Chemicals & Fuels", "Humidity Control"] as const,
  region: "Rwanda & East Africa",
  // Real details, taken from the company's other live site (zeolf.vercel.app).
  email: "consult@zeolf.com",
  // `tel:` needs the exact dialable string; the display form can group digits.
  phone: "+250791566545",
  phoneDisplay: "+250 791 566 545",
  whatsapp: "250787891175",
  address: "KK31 Ave, Kicukiro, Kigali, Rwanda",
  // Kept: it is the company's own line, and it still reads true for a supplier.
  heroHeadline: "Connecting Every Horizon.",
  // The order of the two sentences is the whole repositioning. This page used to
  // introduce a contractor that also sold materials; it now introduces a
  // materials supplier that also builds. The products come first because that is
  // what a buyer arriving here is looking for.
  heroSub:
    "Zeolf supplies asphalt, kaolin, coal, chemicals and waterproofing materials in Rwanda and East Africa.",
  heroPrimaryCta: { label: "Browse the range", href: "#products" },
  heroSecondaryCta: { label: "See the projects", href: "#projects" },
} as const;

export type Division = {
  id: string;
  title: string;
  summary: string;
  points: string[];
  imageAlt: string;
  dark: boolean;
  spanLarge?: boolean;
  /**
   * Which catalogue category this division supplies, and the label for the link
   * that goes there. A division that did not supply products ("Earthworks")
   * points at the full catalogue instead — the link still resolves, and the
   * label says what will happen rather than promising a filter that does not
   * exist.
   */
  category?: Exclude<ProductCategory, "All Products">;
  specLabel: string;
  /**
   * Still offered, but not shown as a card on the homepage. Urban Highways is
   * a real division — it stays on the divisions page, in the footer, the
   * structured data and /site.txt — it just no longer takes one of the three
   * panels in the Divisions section. The card is the only thing suppressed;
   * nothing that describes what the company does depends on it.
   */
  hiddenFromHomepage?: boolean;
};

export const divisions: Division[] = [
  {
    id: "urban-highways",
    title: "Urban Highways & Arterials",
    summary:
      "Multi-lane expressways, roundabouts and pedestrian-safe streetscapes, built to carry heavy axle loads for decades.",
    points: [
      "Multi-lane expressways & interchanges",
      "Roundabouts & pedestrian-safe streets",
      "Stormwater drainage & solar LED lighting",
    ],
    imageAlt: "Roundabout on a wide urban avenue in Kigali, with landscaped island, palms and motorcycles",
    dark: true,
    spanLarge: true,
    hiddenFromHomepage: true,
    category: "Asphalt",
    specLabel: "See the asphalt range",
  },
  {
    id: "rural-feeders",
    title: "Rural Feeder Roads",
    summary:
      "All-weather laterite and chip-seal roads through hilly farmland, with drainage, box culverts and slope stabilisation that hold up through the rainy season.",
    points: [
      "All-weather laterite & chip-seal corridors",
      "Slope stabilisation & box culverts",
      "Erosion-resistant drainage systems",
    ],
    imageAlt: "Rural feeder road winding along a ridge through terraced hills in Rwanda, with a motorcycle in the distance",
    dark: false,
    category: "Chemicals & Fuels",
    specLabel: "See chemicals & fuels",
  },
  {
    id: "earthworks",
    title: "Earthworks & Precision Grading",
    summary:
      "GPS-guided graders, vibratory rollers and soil stabilisation. We grade the formation to the millimetre before anything is laid on it.",
    points: [
      "GPS-guided motor graders",
      "Vibratory rollers & compaction control",
      "Geotechnical soil stabilisation",
    ],
    imageAlt: "Motor grader cutting a red laterite road formation through terraced hills in Rwanda",
    dark: false,
    specLabel: "See the full catalogue",
  },
];

export type ProductCategory =
  | "All Products"
  | "Asphalt"
  | "Chemicals & Fuels"
  | "Industrial Minerals"
  | "Laboratory Supplies"
  | "Humidity Control";

export type Product = {
  id: string;
  name: string;
  category: Exclude<ProductCategory, "All Products">;
  badge: string;
  summary: string;
  tileTitle: string;
  tileDescription: string;
  tileImage?: string;
  imageAlt: string;
  specs: { label: string; value: string }[];
  delivery: string[];
  unit: string;
  /**
   * Where the specification numbers come from, when they are not Zeolf's own
   * test data. The four products below carry figures taken from published
   * material for that class of product, not from a Zeolf test report — the
   * company is only now starting to trade them. Saying so on the page is the
   * difference between a catalogue and a claim.
   */
  specSource?: string;
  /**
   * True only for the line that ends up as a layer in the road cross-section.
   * It gates the "See how it is laid" link, which is meaningless for a
   * desiccant or an amine.
   */
  pavementLayer?: boolean;
};

/**
 * Display order matters twice: this is the order of the filter chips, and it is
 * the order the "All Products" view groups its shelves in. Asphalt leads because
 * it is the flagship line and the one this company is known for.
 */
export const productCategories: ProductCategory[] = [
  "All Products",
  "Asphalt",
  "Chemicals & Fuels",
  "Industrial Minerals",
  "Laboratory Supplies",
  "Humidity Control",
];

export const products: Product[] = [
  {
    id: "dipa",
    name: "DIPA Ver101",
    tileTitle: "DIPA Ver101",
    tileDescription: "Diisopropanolamine for industrial applications.",
    category: "Chemicals & Fuels",
    badge: "Diisopropanolamine · CAS 110-97-4",
    summary: "Diisopropanolamine (DIPA) is an amino alcohol used in industrial applications, including pH adjustment and as an intermediate in chemical processing. Product specifications and suitability depend on the intended application.",
    tileImage: "/images/supplied/dipa-labelled-tank.webp",
    imageAlt: "Illustrative industrial tank labelled DIPA Ver101",
    specs: [
      { label: "Chemical", value: "Diisopropanolamine" },
      { label: "Formula", value: "C₆H₁₅NO₂" },
      { label: "CAS number", value: "110-97-4" },
    ],
    delivery: [],
    unit: "",
    specSource: "General chemical identity; consult product documentation for grade and supply specifications.",
  },
  {
    id: "hma-polymer",
    tileImage: "/images/hma-asphalt-cutout.webp",
    tileTitle: "Hot-Mix Asphalt",
    tileDescription: "For roads and hardstands.",
    name: "Polymer-Modified Hot-Mix Asphalt",
    category: "Asphalt",
    badge: "HMA & Polymer-Modified",
    summary:
      "Wearing course and binder mixes that resist rutting under heavy urban axle loads. Marshall stability tested for tropical heat.",
    imageAlt: "Freshly laid hot-mix asphalt surface under a steel drum roller",
    specs: [
      { label: "Mix grades", value: "AC 14 / AC 20, polymer-modified" },
      { label: "Marshall stability", value: "≥ 12 kN at 60 °C" },
      { label: "Binder content", value: "4.5–5.5% by mass" },
      { label: "Laydown temperature", value: "150–165 °C" },
      { label: "Compaction", value: "≥ 97% of Marshall density" },
    ],
    delivery: ["Hot-mix truck, 12–20 tons", "Site silo discharge", "Night-shift supply"],
    unit: "tons",
    pavementLayer: true,
  },
  {
    id: "hsp-12",
    tileImage: "/images/cutouts/hsp-desiccant.webp",
    tileTitle: "HSP-12",
    tileDescription: "Waterproofing for concrete and masonry.",
    name: "HSP-12 Advanced Humidity & Waterproofing Membrane",
    category: "Humidity Control",
    badge: "Liquid Membrane · Sodium Silicate",
    summary:
      "A high-performance liquid membrane of reactive sodium silicate and emulsified polymer. It penetrates concrete and masonry, crystallising inside the pores under a tough, flexible surface shield — stopping damp walls, leaks and humidity damage instead of sitting on the surface like a waterproof paint that peels.",
    imageAlt: "Blue 40 kg HSP-12 drum of liquid sodium silicate and emulsified membrane coating solution on a timber pallet",
    specs: [
      { label: "Ideal for", value: "Foundations, roofs, bathrooms, basements, damp walls" },
      { label: "Application", value: "Brush, roller or airless sprayer" },
      { label: "Result", value: "Long-lasting, breathable, zero-damp protection" },
      { label: "Active ingredients", value: "Reactive sodium silicate + emulsified polymer" },
      { label: "Form", value: "Liquid, 40 kg net drum" },
    ],
    delivery: ["40 kg net drum"],
    unit: "drums",
    specSource:
      "Product description and application method supplied by Zeolf. Coverage per litre is quoted per substrate and coat build.",
  },
  {
    id: "coal-chemical",
    tileImage: "/images/cutouts/coal-chemical.webp",
    tileTitle: "Coal Chemical",
    tileDescription: "For industrial processing and fuel applications.",
    name: "Coal Chemical",
    category: "Chemicals & Fuels",
    badge: "Formulated · Made to Order",
    summary:
      "Blended coal-based chemical for industrial processing and fuel applications, supplied to a specification agreed with the buyer before the first load.",
    // No photograph: there is nothing honest to photograph yet. The card falls
    // back to a typographic panel rather than borrowing a stock image of
    // somebody else's plant — see the `image === ""` branch in Products.tsx.
    imageAlt: "Illustrative coal chemical products in laboratory glassware",
    specs: [
      { label: "Form", value: "Powder or briquette, to order" },
      { label: "Packaging", value: "25 kg / 50 kg bags, 1 t bags" },
      { label: "Specification", value: "Agreed per contract" },
      { label: "Analysis", value: "Proximate and ultimate, third-party lab" },
      { label: "Origin", value: "Sourced region stated per lot" },
    ],
    delivery: ["Bagged, 25 t per truck", "Bulk tipper", "Sample lots on request"],
    unit: "tons",
    specSource:
      "No fixed grade is published: this line is blended to a buyer's specification, so the contract sets the figures.",
  },
  {
    id: "kaolin-clay",
    tileImage: "/images/cutouts/kaolin-clay.webp",
    tileTitle: "Kaolin Clay",
    tileDescription: "A mineral for ceramics, paints and fillers.",
    name: "Kaolin Clay (Al₂Si₂O₅(OH)₄)",
    category: "Industrial Minerals",
    badge: "CAS 1332-58-7 · Hydrated Aluminium Silicate",
    summary:
      "Hydrated aluminium silicate for ceramics, paint, rubber, paper and construction fillers. Fine, soft, white and chemically inert.",
    imageAlt: "Fine white kaolin clay powder in a heap, illustrative product image",
    specs: [
      { label: "Formula", value: "Al₂Si₂O₅(OH)₄" },
      { label: "CAS number", value: "1332-58-7" },
      { label: "Whiteness", value: "≥ 88 ISO, typical" },
      { label: "Particle size (D50)", value: "1.0–5 µm, grade-dependent" },
      { label: "Moisture", value: "≤ 1.0%" },
      { label: "pH (10% slurry)", value: "4.0–6.0" },
    ],
    delivery: ["25 kg / 50 kg bags", "1 t bulk bags", "Powder or micronised"],
    unit: "tons",
    specSource:
      "Typical published values for industrial-grade kaolin. Grade certificates issued per lot.",
  },
  {
    id: "industrial-chemicals",
    name: "Hydrochloric Acid, Sulfuric Acid & Ethanol",
    tileTitle: "HCl, H₂SO₄ & Ethanol",
    tileDescription: "Chemicals for industrial applications.",
    category: "Chemicals & Fuels",
    badge: "Industrial chemicals",
    summary: "Hydrochloric acid (HCl), sulfuric acid (H₂SO₄) and ethanol are industrial chemicals used in a range of manufacturing and processing applications. Each is a distinct chemical; the appropriate grade, concentration and handling requirements depend on the intended use.",
    tileImage: "/images/supplied/chemical-drums.webp",
    imageAlt: "Illustrative drums labelled hydrochloric acid, sulfuric acid and ethanol",
    specs: [
      { label: "Hydrochloric acid", value: "HCl" },
      { label: "Sulfuric acid", value: "H₂SO₄" },
      { label: "Ethanol", value: "C₂H₅OH" },
      { label: "Grade and concentration", value: "Depend on the product and intended use" },
    ],
    delivery: [],
    unit: "",
    specSource: "General chemical information. Consult the applicable safety data sheet and product documentation for handling, storage and specification details.",
  },
  {
    id: "laboratory-materials-consumables",
    name: "Laboratory Materials & Consumables",
    tileTitle: "Laboratory Materials & Consumables",
    tileDescription: "Everyday materials for laboratory work.",
    category: "Laboratory Supplies",
    badge: "Laboratory supplies",
    summary: "Laboratory materials and consumables support routine sample preparation, handling and testing. Selection depends on the laboratory procedure and its requirements.",
    tileImage: "/images/supplied/laboratory.webp",
    imageAlt: "Illustrative laboratory bench with glassware and testing supplies",
    specs: [
      { label: "Product type", value: "Laboratory materials and consumables" },
      { label: "Use", value: "Sample preparation, handling and testing" },
      { label: "Selection", value: "Depends on the laboratory procedure" },
    ],
    delivery: [],
    unit: "",
    specSource: "General information; availability and specifications vary by item.",
  },

];

export type Project = {
  id: string;
  title: string;
  kind: "Asphalt works" | "Road formation";
  /**
   * Three facts per card, labelled per project. The previous shape hard-coded
   * Length / Terrain / Status on all three, which only makes sense for a job
   * measured in kilometres; a hardstand and a subgrade treatment are documented
   * by the layer and the method instead, so the labels travel with the project.
   */
  stats: { label: string; value: string }[];
  summary: string;
  image: string;
  imageAlt: string;
};

/**
 * Photographed on Zeolf sites, not stock. Every claim in a summary is something
 * visible in its own photograph: the asphalt slab against the pavers, the lime
 * being spread by hand, the formation cut between kerbs.
 *
 * The summaries describe the work and nothing else — the layer, the method, the
 * extent. What else was in the frame is not the card's business: a parked car or
 * a hi-vis vest says nothing about how the road was built, and dates the photo
 * instead of describing the job. The alt text still describes the whole
 * photograph, because that is what alt text is for.
 */
export const projects: Project[] = [
  {
    id: "asphalt-hardstand",
    title: "Commercial hardstand in asphalt",
    kind: "Asphalt works",
    stats: [
      { label: "Surface", value: "Asphalt" },
      { label: "Access", value: "Gated" },
      { label: "Status", value: "In service" },
    ],
    summary:
      "Hot-mix asphalt laid over a compacted base as one continuous slab, edged into the gravel shoulders on both sides.",
    image: "/images/project-asphalt-hardstand.webp",
    imageAlt: "Asphalt hardstand at night under gate lights, its finished edge running out into the gravel shoulder",
  },
  {
    id: "lime-subgrade",
    title: "Lime-stabilised subgrade",
    kind: "Road formation",
    stats: [
      { label: "Treatment", value: "Lime" },
      { label: "Compaction", value: "Roller" },
      { label: "Spread", value: "By hand" },
    ],
    summary:
      "Lateritic subgrade scarified, dressed with lime and compacted in layers with a roller, ready for the base course.",
    image: "/images/project-lime-subgrade.webp",
    imageAlt: "Workers spreading lime across red laterite subgrade while a small yellow roller compacts it beside a hedge",
  },
  {
    id: "kigali-formation",
    title: "Residential road formation",
    kind: "Road formation",
    stats: [
      { label: "Layer", value: "Formation" },
      { label: "Edging", value: "Kerb" },
      { label: "Status", value: "Active" },
    ],
    summary:
      "A residential slope in Kigali cut and graded to formation level across its full width between precast kerbs, ready for the base course and surfacing.",
    image: "/images/project-formation.webp",
    imageAlt: "Graded red laterite road formation running between white houses and precast kerbs, with trees ahead",
  },
];

/** Each footer link carries its own target: a label is not an href. */
/**
 * The flagship lines, as footer links. Derived from `products` rather than
 * typed out, so the footer cannot drift from the catalogue. Hot-mix asphalt
 * always leads because it is the line the company is known for.
 */

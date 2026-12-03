/**
 * Zeolf — single source of truth for all company info, products and metrics.
 * Edit everything here; components read from this file only.
 * Region context: Rwanda & East Africa — metric units (km, tons, mm, MPa).
 */

export const brand = {
  name: "Zeolf",
  // The client asked for the registered form to read as the brand alone.
  legalName: "Zeolf",
  tagline: "Connecting Every Horizon.",
  focus: ["Construction", "Industrial Minerals", "Chemicals & Fuels", "Humidity Control"] as const,
  region: "Rwanda & East Africa",
  // Real details, taken from the company's other live site (zeolf.vercel.app).
  email: "consult@zeolf.com",
  // `tel:` needs the exact dialable string; the display form can group digits.
  phone: "+250791566545",
  phoneDisplay: "+250 791 566 545",
  address: "KK31 Ave, Kicukiro, Kigali, Rwanda",
  // The three accounts, opened and checked before they went in. LinkedIn's URL
  // arrived with `?originalSubdomain=rw` on it; that is a tracking parameter,
  // not part of the company, so the canonical form is what is published here
  // and what the schema carries.
  social: [
    { label: "X", href: "https://x.com/zeolf_team" },
    { label: "Instagram", href: "https://www.instagram.com/zeolf_team/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/zeolf" },
  ],
  // Kept: it is the company's own line, and it still reads true for a supplier.
  heroHeadline: "Connecting Every Horizon.",
  // The company's own statement of what it is, edited for grammar and rhythm
  // rather than replaced: advanced materials that connect communities, earth
  // material turned into sustainable, high-end products. The four lines of work
  // it names — houses, roads, sanitation, energy — stay, carry the "complex
  // materials" claim as the thing underneath them, and are held to one sentence
  // so the hero stays a claim.
  heroSub:
    "Zeolf builds with advanced materials that connect communities — earth material turned into sustainable, high-end products for daily life: houses, rural roads, sanitation and energy works, and the complex materials behind them.",
} as const;

export const nav = {
  // Products lead the nav: this is a supplier's site that also builds, so the
  // catalogue is the first thing a buyer can reach. The divisions moved behind
  // "What we build", which is where they belong now that they are a second act.
  //
  // Products is the one entry that is a page, not a section: it points at
  // /products, which carries every line and every published figure. The
  // homepage still previews six of them, but a buyer who clicks "Products" is
  // asking for the catalogue, not for the top of the homepage's short version
  // of it. The other three stay in-page anchors, and only those feed the scroll
  // spy.
  links: [
    { label: "Products", href: "/products" },
    { label: "What we build", href: "#divisions" },
    { label: "Projects", href: "#projects" },
    { label: "Materials quality", href: "#anatomy" },
  ],
  cta: { label: "Request a Quote" },
} as const;

export const narrative = {
  lines: [
    "From all-weather rural feeder corridors to multi-lane urban arteries.",
    "Precision-graded foundations.",
    "High-load asphalt mixes.",
    "Engineered to connect communities and move commerce.",
  ],
  // Read by the hero. It used to be a copy nobody imported while Hero.tsx kept
  // its own hand-typed array; two lists, one page, and only one of them edited.
  // Ordered for the hero, which shows the first two beside the live product
  // count. A buyer checks supply first, then proof, then standard.
  metrics: [
    { value: "24/7", unit: "", label: "Plant & dispatch" },
    { value: "850+", unit: "km", label: "Roads built" },
    { value: "99.4", unit: "%", label: "Compaction standard" },
  ],
} as const;

export type Division = {
  id: string;
  title: string;
  summary: string;
  points: string[];
  image: string;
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
   * Still offered, but not shown as a card in the Divisions section. The
   * division keeps its nav entry, quote-form option, structured data and
   * /site.txt entry — only the homepage panel is suppressed.
   */
  hiddenFromHomepage?: boolean;
};

export const divisions: Division[] = [
  {
    // Was "Urban Highways & Arterials", a claim about multi-lane expressways
    // and interchanges that the company's own photographs do not support: the
    // asphalt it shows is a hardstand, a yard edge, a flush meeting with block
    // paving. Renamed to what the work actually is.
    id: "asphalt-works",
    title: "Asphalt Works & Hardstands",
    summary:
      "Hot-mix asphalt over a compacted base: hardstands, yards, access roads and site entrances, edged into the surrounding surfacing.",
    points: [
      "Hardstands & yards",
      "Access roads & site entrances",
      "Hot-mix surfacing over a compacted base",
    ],
    image: "/images/urban-highway.webp",
    imageAlt: "New asphalt hardstand at a Kigali venue, meeting hexagonal block paving at a flush edge",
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
    image: "/images/rural-feeder.webp",
    imageAlt: "Laterite road formation between a precast kerb and a garden wall, with green hills beyond",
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
    image: "/images/grader.webp",
    imageAlt: "Crew shovelling and levelling a red laterite formation by hand, with a blue water hose on the ground",
    dark: false,
    specLabel: "See the full catalogue",
  },
];

export type ProductCategory =
  | "All Products"
  | "Asphalt"
  | "Chemicals & Fuels"
  | "Industrial Minerals"
  | "Humidity Control";

export type Product = {
  id: string;
  name: string;
  category: Exclude<ProductCategory, "All Products">;
  badge: string;
  summary: string;
  /**
   * The card's own teaser, where the catalogue paragraph is longer than the
   * three lines a card gives it. Same claim, fewer words — the full summary
   * stays on /products, so nothing is lost, and the card ends on a full stop
   * instead of being cut mid-word by the line clamp.
   */
  cardSummary?: string;
  image: string;
  imageAlt: string;
  specs: { label: string; value: string }[];
  /**
   * The catalogue in plain words: what the material is, and what it is used
   * for. These two lines open a card, because most people arriving here are
   * not comparing Marshall stabilities — they are asking "is this the thing I
   * need?" The numbers are still printed underneath, and nothing is stated
   * here that is not already in `specs` below.
   */
  whatItIs: string;
  usedFor: string;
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
  "Humidity Control",
];

export const products: Product[] = [
  {
    id: "hma-polymer",
    /*
     * The product's own name, not the company's. "Zeolf Hot-Mix Asphalt" named
     * the seller in the title slot, which a buyer reading a catalogue has no use
     * for — every line here is Zeolf's — and it hid the two facts that identify
     * the material: it is polymer-modified, and it is AC 14 / AC 20. Those moved
     * into the badge, where the other lines carry their grade marks.
     */
    name: "Polymer-Modified Hot-Mix Asphalt",
    category: "Asphalt",
    badge: "AC 14 / AC 20",
    summary:
      "Wearing course and binder mixes that resist rutting under heavy urban axle loads. Marshall stability tested for tropical heat.",
    image: "/images/hma-asphalt.webp",
    imageAlt:
      "Freshly laid hot-mix asphalt, still black and coarse at its edge against the red laterite, with a roller working behind",
    specs: [
      { label: "Mix grades", value: "AC 14 / AC 20, polymer-modified" },
      { label: "Marshall stability", value: "≥ 12 kN at 60 °C" },
      { label: "Binder content", value: "4.5–5.5% by mass" },
      { label: "Laydown temperature", value: "150–165 °C" },
      { label: "Compaction", value: "≥ 97% of Marshall density" },
    ],
    whatItIs:
      "Asphalt mixed and laid hot: crushed stone and sand bound with bitumen, rolled while it is still warm.",
    usedFor: "The top layer of a road or a hardstand that carries heavy traffic — the surface tyres run on.",
    pavementLayer: true,
  },
  {
    id: "hsp-12",
    name: "HSP-12 Advanced Humidity & Waterproofing Membrane",
    category: "Humidity Control",
    badge: "Liquid Membrane · Sodium Silicate",
    summary:
      "A high-performance liquid membrane of reactive sodium silicate and emulsified polymer. It penetrates concrete and masonry, crystallising inside the pores under a tough, flexible surface shield — stopping damp walls, leaks and humidity damage instead of sitting on the surface like a waterproof paint that peels.",
    image: "/images/hsp-desiccant.webp",
    imageAlt: "Blue 40 kg HSP-12 drum of liquid sodium silicate and emulsified membrane coating solution on a timber pallet",
    specs: [
      { label: "Ideal for", value: "Foundations, roofs, bathrooms, basements, damp walls" },
      { label: "Application", value: "Brush, roller or airless sprayer" },
      { label: "Result", value: "Long-lasting, breathable, zero-damp protection" },
      { label: "Active ingredients", value: "Reactive sodium silicate + emulsified polymer" },
      { label: "Form", value: "Liquid, 40 kg net drum" },
    ],
    whatItIs:
      "A liquid membrane of reactive sodium silicate and emulsified polymer. It soaks into concrete and masonry and sets inside the pores, under a flexible skin.",
    usedFor:
      "Damp walls, foundations, basements, bathrooms and roofs — keeping water out of the wall instead of sitting on top of it.",
    specSource:
      "Product description and application method supplied by Zeolf. Coverage per litre is quoted per substrate and coat build.",
  },
  {
    id: "coal-chemical",
    name: "Coal Chemical",
    category: "Chemicals & Fuels",
    badge: "Formulated · Made to Order",
    summary:
      "Blended coal-based chemical for industrial processing and fuel applications, supplied to a specification agreed with the buyer before the first load.",
    cardSummary:
      "Blended coal-based chemical for industrial processing and fuel applications, supplied to specification before the first load.",
    // The laboratory shot of the coal-derived lines: coal tar, ammonium liquor
    // and coke. Supplied by Zeolf; the other catalogue lines without a
    // photograph still fall back to the typographic panel in Products.tsx.
    image: "/images/coal-chemical.webp",
    imageAlt: "Laboratory glassware holding coal tar, ammonium liquor and coke beside a distillation flask",
    specs: [
      { label: "Form", value: "Powder or briquette, to order" },
      { label: "Packaging", value: "25 kg / 50 kg bags, 1 t bags" },
      { label: "Specification", value: "Agreed per contract" },
      { label: "Analysis", value: "Proximate and ultimate, third-party lab" },
      { label: "Origin", value: "Sourced region stated per lot" },
    ],
    whatItIs:
      "A coal-based chemical blended to the specification agreed with the buyer before the first load.",
    usedFor: "Industrial processing and fuel applications, supplied as powder or briquettes to order.",
    specSource:
      "No fixed grade is published: this line is blended to a buyer's specification, so the contract sets the figures.",
  },
  {
    id: "kaolin-clay",
    name: "Kaolin Clay (Al₂Si₂O₅(OH)₄)",
    category: "Industrial Minerals",
    badge: "CAS 1332-58-7 · Kaolinite",
    summary:
      "Hydrated aluminium silicate for ceramics, paint, rubber, paper and construction fillers. Fine, soft, white and chemically inert.",
    // No photograph of the bagged product exists yet; the card falls back to
    // its spec panel rather than borrowing a picture of something else.
    image: "",
    imageAlt: "",
    specs: [
      { label: "Formula", value: "Al₂Si₂O₅(OH)₄" },
      { label: "CAS number", value: "1332-58-7" },
      { label: "Whiteness", value: "≥ 88 ISO, typical" },
      { label: "Particle size (D50)", value: "1.0–5 µm, grade-dependent" },
      { label: "Moisture", value: "≤ 1.0%" },
      { label: "pH (10% slurry)", value: "4.0–6.0" },
    ],
    whatItIs: "A fine, soft, white clay — hydrated aluminium silicate, and chemically inert.",
    usedFor: "Ceramics, paint, rubber, paper and construction fillers.",
    specSource:
      "Typical published values for industrial-grade kaolin. Grade certificates issued per lot.",
  },
  {
    id: "coal-fuel",
    name: "Coal Fuel",
    category: "Chemicals & Fuels",
    badge: "Graded by Proximate Analysis",
    summary:
      "Thermal coal for kilns, boilers and industrial heating, graded on proximate analysis and gross calorific value and sampled before dispatch.",
    cardSummary:
      "Thermal coal for kilns, boilers and industrial heating, graded on proximate analysis and gross calorific value, sampled per lot.",
    image: "",
    imageAlt: "",
    specs: [
      { label: "Grade", value: "Thermal, selected to application" },
      { label: "Gross calorific value", value: "Stated per lot, ≥ 17 MJ/kg range" },
      { label: "Ash (proximate)", value: "Stated per lot" },
      { label: "Moisture (proximate)", value: "Stated per lot" },
      { label: "Sizing", value: "Lump or screened, to order" },
    ],
    whatItIs:
      "Thermal coal, graded on proximate analysis and gross calorific value and sampled before dispatch.",
    usedFor: "Kilns, boilers and industrial heating.",
    specSource:
      "Grading follows ASTM proximate analysis and calorific testing; the lot analysis travels with the load.",
  },
  {
    id: "dipa",
    name: "DIPA Ver101",
    category: "Chemicals & Fuels",
    badge: "Diisopropanolamine · CAS 110-97-4",
    summary:
      "Diisopropanolamine (DIPA), a secondary amino alcohol used as a pH neutraliser, emulsifier and corrosion inhibitor, and as an intermediate for coatings, metalworking fluids and gas treatment.",
    cardSummary:
      "A secondary amino alcohol used as a pH neutraliser, emulsifier and corrosion inhibitor, and as an intermediate for coatings.",
    image: "/images/dipa-liquid.webp",
    imageAlt: "Worker decanting pale liquid from a yellow jerrycan into white buckets on bare laterite",
    specs: [
      { label: "Chemical", value: "Diisopropanolamine, C₆H₁₅NO₂" },
      { label: "CAS number", value: "110-97-4" },
      { label: "Assay", value: "≥ 99%" },
      { label: "Appearance", value: "White solid or pale yellow liquid above 42 °C" },
      { label: "Molar mass", value: "133.19 g/mol" },
      { label: "Flash point", value: "126 °C" },
    ],
    whatItIs:
      "Diisopropanolamine: a secondary amino alcohol, a white solid that becomes a pale liquid above 42 °C.",
    usedFor:
      "Neutralising pH, emulsifying and inhibiting corrosion, and as a building block for coatings, metalworking fluids and gas treatment.",
    specSource:
      "Typical published values for diisopropanolamine, CAS 110-97-4. Certificate of analysis issued per batch.",
  },
];

export const roadLayers = {
  urban: {
    title: "Urban Highway Cross-Section",
    designLife: "20-year pavement design",
    layers: [
      {
        name: "Wearing Surface",
        spec: "50 mm AC 14 polymer-modified",
        thickness: 50,
        material: "Polymer-modified asphalt concrete",
        purpose: "Rut-resistant riding surface carrying heavy axle loads in tropical heat.",
        texture: "surface",
      },
      {
        name: "Binder Course",
        spec: "70 mm AC 20",
        thickness: 70,
        material: "AC 20 dense-graded asphalt",
        purpose: "Spreads wheel loads into the base and resists fatigue cracking.",
        texture: "binder",
      },
      {
        name: "Crushed Base",
        spec: "200 mm 0/31.5 mm, CBR ≥ 80%",
        thickness: 200,
        material: "Crushed granite base course",
        purpose: "Carries the traffic. Graded, rolled and proof-tested to 99.4% compaction.",
        texture: "base",
      },
      {
        name: "Sub-Base",
        spec: "150 mm 0/20 mm, CBR ≥ 30%",
        thickness: 150,
        material: "Natural gravel sub-base",
        purpose: "Drainage layer and platform that keeps the base off the formation.",
        texture: "subbase",
      },
      {
        name: "Subgrade",
        spec: "Compacted formation, ≥ 95% MDD",
        thickness: 0,
        material: "In-situ compacted formation",
        purpose: "The ground itself, stripped, shaped and compacted before anything goes on top.",
        texture: "subgrade",
      },
    ],
  },
  rural: {
    title: "Rural Feeder Road Cross-Section",
    designLife: "15-year rural design",
    layers: [
      {
        name: "Chip-Seal Surface",
        spec: "Double surface dressing, CRS-2",
        thickness: 20,
        material: "Double chip seal on CRS-2 emulsion",
        purpose: "Seals the base against rain and gives grip at a fraction of asphalt cost.",
        texture: "surface",
      },
      {
        name: "Prime Coat",
        spec: "MC-30 at 0.9 L/m²",
        thickness: 0,
        material: "MC-30 cutback prime",
        purpose: "Bonds the seal to the base and stops the surface stripping.",
        texture: "binder",
      },
      {
        name: "Laterite Base",
        spec: "150 mm, PI ≤ 25",
        thickness: 150,
        material: "Natural laterite base",
        purpose: "Locally won laterite, shaped to camber so water leaves the road fast.",
        texture: "base",
      },
      {
        name: "Sub-Base",
        spec: "150 mm gravel, CBR ≥ 25%",
        thickness: 150,
        material: "Natural gravel sub-base",
        purpose: "Bridges soft spots across hilly terrain and carries the base evenly.",
        texture: "subbase",
      },
      {
        name: "Subgrade",
        spec: "Shaped & compacted, cambered 4%",
        thickness: 0,
        material: "Shaped in-situ formation",
        purpose: "Cambered at 4% so runoff reaches the side drains instead of the pavement.",
        texture: "subgrade",
      },
    ],
  },
} as const;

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
const productLinks = products
  .slice()
  .sort((a, b) => Number(!!b.pavementLayer) - Number(!!a.pavementLayer))
  .slice(0, 4)
  .map((p) => ({
    // The name carries its formula and CAS number in a footer link, which is
    // noise at 13px: use the short form for the four that have one.
    label: p.name.replace(/ \(.*\)$/, ""),
    href: `/products#${p.id}`,
  }));

export const footerColumns = [
  {
    heading: "Infrastructure",
    // "Rural Feeders" and "Earthworks & Grading" used to sit here pointing at
    // /#rural-feeders and /#earthworks. Neither id has ever existed: the three
    // divisions live inside one gallery panel with a single section id, so those
    // two footer links ran nowhere. The section they described is still reachable
    // through the first link below, so the labels are gone rather than aimed at
    // something that would only half-answer them.
    links: [
      { label: "Rural Feeder Roads", href: "/#divisions" },
      { label: "Drainage & Culverts", href: "/#products" },
    ],
  },
  {
    // These four were hand-written and outlived the products they pointed at.
    // Every href is now derived from the catalogue itself, so deleting a product
    // cannot leave a footer link to a page anchor that no longer exists.
    heading: "Products",
    links: productLinks,
  },
  {
    heading: "Standards & Safety",
    links: [
      { label: "Construction quality", href: "/#anatomy" },
      { label: "Compaction standard", href: "/#anatomy" },
      { label: "Material Testing", href: "/#anatomy" },
      { label: "Site Safety", href: "/#projects" },
    ],
  },
  {
    heading: "Zeolf Company",
    links: [
      { label: "About Zeolf", href: "/#top" },
      { label: "Contact", href: "/#contact" },
    ],
  },
] as const;

export const companyLine =
  "Zeolf, Kigali. Roads, earthworks and construction materials.";

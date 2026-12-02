/**
 * Zeolf — single source of truth for all company info, products and metrics.
 * Edit everything here; components read from this file only.
 * Region context: Rwanda & East Africa — metric units (km, tons, mm, MPa).
 */

export const brand = {
  name: "Zeolf",
  legalName: "Zeolf Infrastructure Ltd.",
  tagline: "Connecting Every Horizon.",
  focus: ["Construction", "Industrial Minerals", "Chemicals & Fuels", "Humidity Control"] as const,
  region: "Rwanda & East Africa",
  // Real details, taken from the company's other live site (zeolf.vercel.app).
  email: "consult@zeolf.com",
  // `tel:` needs the exact dialable string; the display form can group digits.
  phone: "+250791566545",
  phoneDisplay: "+250 791 566 545",
  address: "KK31 Ave, Kicukiro, Kigali, Rwanda",
  // Kept: it is the company's own line, and it still reads true for a supplier.
  heroHeadline: "Connecting Every Horizon.",
  // The company's own statement of what it is. It leads with the material and
  // the portfolio it becomes, because that is the whole business: earth material
  // refined into durable products, and the crews that put them in the ground —
  // rural feeder roads and urban highways, houses, sanitation and energy works.
  heroSub:
    "Zeolf builds with advanced materials that connect communities — earth material turned into durable, high-end products for daily life: all-weather rural feeder roads, high-capacity urban highways, houses, sanitation, energy works and complex materials. The same crews take every job from subgrade to finished surface.",
  heroPrimaryCta: { label: "Browse the range", href: "#products" },
  heroSecondaryCta: { label: "See the projects", href: "#projects" },
} as const;

export const nav = {
  // Products lead the nav: this is a supplier's site that also builds, so the
  // catalogue is the first thing a buyer can reach. The divisions moved behind
  // "What we build", which is where they belong now that they are a second act.
  links: [
    { label: "Products", href: "#products" },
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
   * Where the card's one link goes. The road divisions open the catalogue
   * filtered to the category they supply; housing, sanitation and energy have
   * no catalogue line of their own, so their link opens the quote drawer
   * instead of dropping the reader on an unfiltered product grid.
   */
  cta?: "catalogue" | "quote";
  /**
   * Still offered, but not shown as a card on the homepage. Urban Highways is
   * a real division — it stays in the nav, the footer, the quote form, the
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
    image: "/images/urban-highway.jpg",
    imageAlt: "New asphalt hardstand at a Kigali venue, meeting hexagonal block paving at a flush edge",
    dark: true,
    spanLarge: true,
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
    image: "/images/rural-feeder.jpg",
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
  {
    id: "houses",
    title: "Houses & Structures",
    summary:
      "Residential and small commercial builds on the same grading and drainage discipline as a road: set out, founded and finished by the crews that build our pavements.",
    points: [
      "Foundations, slabs & blockwork",
      "Damp-proofing with HSP-12 membrane",
      "Roofing, drainage & site works",
    ],
    image: "/images/division-houses.jpg",
    imageAlt: "Row of contemporary houses with rendered walls and planted frontages on a hillside street",
    dark: false,
    cta: "quote",
    specLabel: "Price a build",
  },
  {
    id: "sanitation",
    title: "Sanitation & Water",
    summary:
      "Latrines, septic and water storage built to be used every day: reinforced tanks, waterproof renders and the drainage around them.",
    points: [
      "Water tanks & storage structures",
      "Latrine blocks & septic works",
      "Waterproof renders & tank lining",
    ],
    image: "/images/division-sanitation.jpg",
    imageAlt: "Masons laying the curved brick wall of a water tank, with a finished building and site crew behind",
    dark: false,
    cta: "quote",
    specLabel: "Price a project",
  },
  {
    id: "energy",
    title: "Energy Installations",
    summary:
      "Solar mounting, roof penetrations and the concrete under it, installed weathertight — the fixing detail matters as much as the panels.",
    points: [
      "Solar rooftop mounting & rails",
      "Roof penetrations & waterproofing",
      "Concrete plinths & cable trenches",
    ],
    image: "/images/division-energy.jpg",
    imageAlt: "Two installers in harnesses fitting solar panels across a tiled roof",
    dark: false,
    cta: "quote",
    specLabel: "Price an install",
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
  image: string;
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
  "Humidity Control",
];

export const products: Product[] = [
  {
    id: "hma-polymer",
    name: "Zeolf Hot-Mix Asphalt",
    category: "Asphalt",
    badge: "HMA & Polymer-Modified",
    summary:
      "Wearing course and binder mixes that resist rutting under heavy urban axle loads. Marshall stability tested for tropical heat.",
    image: "/images/hma-asphalt.webp",
    imageAlt: "Freshly laid hot-mix asphalt apron with a flush edge against the surrounding block paving",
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
    delivery: ["40 kg drum, palletised", "Ex-Kigali store", "Bulk call-off for contractors"],
    unit: "drums",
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
    delivery: ["Bagged, 25 t per truck", "Bulk tipper", "Sample lots on request"],
    unit: "tons",
    specSource:
      "No fixed grade is published: this line is blended to a buyer's specification, so the contract sets the figures.",
  },
  {
    id: "kaolin-clay",
    name: "Kaolin Clay (Al₂Si₂O₅(OH)₄)",
    category: "Industrial Minerals",
    badge: "CAS 1332-58-7 · Hydrated Aluminium Silicate",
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
    delivery: ["25 kg / 50 kg bags", "1 t bulk bags", "Powder or micronised"],
    unit: "tons",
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
    image: "",
    imageAlt: "",
    specs: [
      { label: "Grade", value: "Thermal, selected to application" },
      { label: "Gross calorific value", value: "Stated per lot, ≥ 17 MJ/kg range" },
      { label: "Ash (proximate)", value: "Stated per lot" },
      { label: "Moisture (proximate)", value: "Stated per lot" },
      { label: "Sizing", value: "Lump or screened, to order" },
    ],
    delivery: ["Bulk tipper, 25–30 t", "Bagged on request", "Sampled and analysed per lot"],
    unit: "tons",
    specSource:
      "Grading follows ASTM proximate analysis and calorific testing; the lot analysis travels with the delivery.",
  },
  {
    id: "dipa",
    name: "DIPA Ver101",
    category: "Chemicals & Fuels",
    badge: "Diisopropanolamine · CAS 110-97-4",
    summary:
      "Diisopropanolamine (DIPA), a secondary amino alcohol used as a pH neutraliser, emulsifier and corrosion inhibitor, and as an intermediate for coatings, metalworking fluids and gas treatment.",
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
    delivery: ["210 kg drums", "IBC containers", "Cold storage, dry and ventilated"],
    unit: "drums",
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
      "The finished apron after dark, taking parked cars and foot traffic: hot-mix asphalt laid over a compacted base and edged into the gravel shoulders on both sides.",
    image: "/images/project-asphalt-hardstand.jpg",
    imageAlt: "Asphalt apron at night lit by gate lights, with parked cars on the gravel shoulder and a lit building beyond",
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
      "Lateritic subgrade scarified, dressed with lime by hand and rolled in layers behind a walk-behind compactor before the base course goes down.",
    image: "/images/project-lime-subgrade.jpg",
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
      "A residential slope in Kigali brought to formation level across its full width between precast kerbs, ready for the base course and surfacing.",
    image: "/images/project-formation.jpg",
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
    links: [
      { label: "Urban Highways", href: "/#urban-highways" },
      { label: "Rural Feeders", href: "/#rural-feeders" },
      { label: "Earthworks & Grading", href: "/#earthworks" },
      { label: "Houses & Structures", href: "/#houses" },
      { label: "Sanitation & Water", href: "/#sanitation" },
      { label: "Energy Installations", href: "/#energy" },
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
      { label: "Projects", href: "/#projects" },
      { label: "Request a quote", href: "/#top" },
      { label: "Contact", href: "/#contact" },
    ],
  },
] as const;

export const companyLine =
  "Zeolf Infrastructure Ltd., Kigali. Roads, earthworks and construction materials.";

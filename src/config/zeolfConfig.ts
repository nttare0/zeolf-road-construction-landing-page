/**
 * Zeolf — single source of truth for all company info, products and metrics.
 * Edit everything here; components read from this file only.
 * Metric units: km, tons, mm and MPa.
 */

export const brand = {
  name: "Zeolf",
  legalName: "Zeolf",
  tagline: "Connecting Every Horizon.",
  focus: ["Construction", "Industrial Minerals", "Chemical & Polymer", "Humidity Control"] as const,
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
    "Zeolf supplies kaolin, coal, chemicals and waterproofing materials.",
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
  /** Whether to omit this division from homepage cards. */
  hiddenFromHomepage?: boolean;
};

export const divisions: Division[] = [
  {
    id: "rural-feeders",
    title: "Rural Feeder Roads",
    summary:
      "All-weather laterite and chip-seal roads, with drainage, box culverts and slope stabilisation.",
    points: [
      "All-weather laterite & chip-seal corridors",
      "Slope stabilisation & box culverts",
      "Erosion-resistant drainage systems",
    ],
    imageAlt: "Rural feeder road winding along a ridge",
    dark: false,
    category: "Chemical & Polymer",
    specLabel: "See chemical & polymer products",
  },
  {
    id: "trenches-drainage",
    title: "Trenches & Drainage",
    summary:
      "Trench and drainage works to help manage water alongside roads and infrastructure.",
    points: [
      "Drainage trenches",
      "Roadside drainage",
      "Culverts & water management",
    ],
    imageAlt: "Roadside drainage works",
    dark: false,
    specLabel: "See the full catalogue",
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
    imageAlt: "Motor grader cutting a red laterite road formation through terraced hills",
    dark: false,
    specLabel: "See the full catalogue",
  },
];

export type ProductCategory =
  | "All Products"
  | "Chemical & Polymer"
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
  details?: { title: string; text: string }[];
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
 * the order the "All Products" view groups its shelves in.
 */
export const productCategories: ProductCategory[] = [
  "All Products",
  "Chemical & Polymer",
  "Industrial Minerals",
  "Laboratory Supplies",
  "Humidity Control",
];

export const products: Product[] = [
  {
    id: "dipa",
    name: "DIPA Ver101",
    tileTitle: "DIPA Ver101",
    tileDescription: "A soil stabilisation concept for roads and civil works.",
    category: "Chemical & Polymer",
    badge: "Polymer-based soil stabilisation · In development",
    summary: "DIPA Ver101 is a polymer-based soil stabilisation formulation in development for road construction and civil engineering. The concept explores combining complementary polymers to support soil binding and improve stabilisation. Performance and suitability are subject to formulation and testing.",
    tileImage: "/images/supplied/dipa-labelled-tank.webp",
    imageAlt: "Illustrative industrial tank labelled DIPA Ver101",
    specs: [
      { label: "Status", value: "Product development concept" },
      { label: "Technology", value: "Proposed two-polymer soil stabilisation system" },
      { label: "Intended applications", value: "Rural roads, subgrade, road base and industrial access roads" },
      { label: "Proposed variants", value: "Red, green and black for product identification" },
    ],
    delivery: [],
    unit: "",
    specSource: "Development concept only. Polymer compatibility, formulation and performance require evaluation. Colours do not imply different performance levels.",
    details: [
      { title: "The formulation concept", text: "DIPA Ver101 is being developed as a polymer-based soil stabilisation formulation. The concept combines polymer components, water, colourants and selected chemical solutions. Its intended role is to support soil binding and stabilisation for road construction and other civil works." },
      { title: "How the two-polymer concept works", text: "The proposed approach combines polymers with complementary roles: one may contribute to soil particle adhesion and cohesion, while the other may support film formation, flexibility or water resistance. A combined system is intended to work together, but improved performance cannot be assumed without testing." },
      { title: "Intended applications", text: "Potential applications include rural road stabilisation, road subgrade improvement, road base and sub-base, and industrial access roads. Suitability depends on the soil, formulation and project conditions and must be evaluated for each use." },
      { title: "Colour variants", text: "Red (R), green (G) and black (B) are proposed as product identification variants. Their colours do not establish different performance levels; any differences must be supported by formulation data and test results." },
      { title: "Development and testing", text: "Mixing two polymers does not automatically produce a stronger system. Compatibility, molecular interactions, pH, ionic strength, concentration and curing conditions need evaluation. Performance, specifications and availability have not been established by this concept." },
    ],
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
    details: [
      { title: "Where it can be used", text: "HSP-12 is described for concrete and masonry applications including foundations, roofs, bathrooms, basements and damp walls. Confirm the substrate, exposure and suitability for your project before use." },
      { title: "Application and coverage", text: "The stated application methods include brush, roller and airless sprayer. Coverage depends on the substrate and coat build; request the current product instructions and project-specific guidance before application." },
      { title: "Product information", text: "The product is described as a liquid containing sodium silicate and emulsified polymer. Ask for the current technical and safety documentation, packaging and availability before ordering." },
    ],
  },
  {
    id: "coal-chemical",
    tileImage: "/images/cutouts/coal-chemical.webp",
    tileTitle: "Coal Chemical",
    tileDescription: "For industrial processing and fuel applications.",
    name: "Coal Chemical",
    category: "Chemical & Polymer",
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
    details: [
      { title: "Industrial applications", text: "Coal-based materials may be used in fuel and industrial processing applications. The appropriate material depends on the customer's process, feedstock and technical requirements." },
      { title: "Development concept", text: "Zeolf is developing a coal-chemical platform to explore coal-derived materials and chemical intermediates. Potential processing pathways include carbonisation, gasification, pyrolysis, extraction and separation; these are development pathways, not a guarantee of current production capacity." },
      { title: "Specifications and enquiries", text: "Product specifications should be agreed for each order. Discuss the intended use, required analysis, quantity, packaging and availability with Zeolf before purchase." },
    ],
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
    details: [
      { title: "About kaolin", text: "Kaolin is a clay mineral used in applications such as ceramics, paints, paper, rubber and fillers. Requirements for whiteness, particle size and other properties vary by application and grade." },
      { title: "Grade and specifications", text: "The listed values are typical published reference figures, not a guarantee for a particular Zeolf lot. Request the available grade documentation and a lot-specific certificate before selecting a material." },
      { title: "Packaging and enquiries", text: "Discuss the required grade, quantity, packaging and delivery arrangements with Zeolf; availability and terms should be confirmed for each order." },
    ],
  },
  {
    id: "industrial-chemicals",
    name: "Hydrochloric Acid, Sulfuric Acid & Ethanol",
    tileTitle: "HCl, H₂SO₄ & Ethanol",
    tileDescription: "Chemicals for industrial applications.",
    category: "Chemical & Polymer",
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
    details: [
      { title: "Understanding the range", text: "Hydrochloric acid, sulfuric acid and ethanol are distinct chemicals. The appropriate product, grade and concentration depend on the process and intended use." },
      { title: "Handling and storage", text: "Each chemical has its own hazards and handling requirements. Consult the applicable safety data sheet and follow local requirements for storage, handling and transport." },
      { title: "Request product information", text: "When enquiring, specify the chemical, intended application, required grade or concentration, quantity and packaging. Confirm availability and documentation with Zeolf." },
    ],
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
    details: [
      { title: "Intended use", text: "Laboratory materials and consumables support activities such as sample preparation, handling and testing. The appropriate items depend on the procedure and the laboratory's requirements." },
      { title: "Selecting supplies", text: "Consider compatibility with samples and methods, required dimensions, material and any applicable quality requirements. Specifications vary by item." },
      { title: "Availability and enquiries", text: "Contact Zeolf with the item names, specifications and quantities needed. Availability, documentation and packaging should be confirmed for each enquiry." },
    ],
  },

];

export type Project = {
  id: string;
  title: string;
  kind: "Soil stabilisation" | "Road formation";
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
 * visible in its own photograph: the paved entrance, the lime being spread by
 * hand, and the formation cut between kerbs.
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
    title: "Commercial hardstand with DIPA Ver101",
    kind: "Soil stabilisation",
    stats: [
      { label: "Product", value: "DIPA Ver101" },
      { label: "Access", value: "Gated" },
      { label: "Status", value: "In service" },
    ],
    summary:
      "A paved entrance to a gated property, using DIPA Ver101, with gravel shoulders on either side.",
    image: "/images/mosaic/entrance.webp",
    imageAlt: "Paved entrance leading to a gate, with gravel shoulders and workers nearby",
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
      "A residential slope cut and graded to formation level across its full width between precast kerbs, ready for the base course and surfacing.",
    image: "/images/project-formation.webp",
    imageAlt: "Graded red laterite road formation running between white houses and precast kerbs, with trees ahead",
  },
];

/** Each footer link carries its own target: a label is not an href. */
/**
 * The flagship lines, as footer links. Derived from `products` rather than
 * typed out, so the footer cannot drift from the catalogue.
 */

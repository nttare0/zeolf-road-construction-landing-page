/**
 * Zeolf — single source of truth for all company info, products and metrics.
 * Edit everything here; components read from this file only.
 * Region context: Rwanda & East Africa — metric units (km, tons, mm, MPa).
 */

export const brand = {
  name: "Zeolf",
  legalName: "Zeolf Infrastructure Ltd.",
  tagline: "Connecting Every Horizon.",
  focus: ["Rural Feeder Roads", "Urban Highways", "Road Construction Products"] as const,
  region: "Rwanda & East Africa",
  // Real details, taken from the company's other live site (zeolf.vercel.app).
  email: "consult@zeolf.com",
  // `tel:` needs the exact dialable string; the display form can group digits.
  phone: "+250791566545",
  phoneDisplay: "+250 791 566 545",
  address: "KK31 Ave, Kicukiro, Kigali, Rwanda",
  heroHeadline: "Connecting Every Horizon.",
  heroSub:
    "Zeolf builds all-weather rural feeder roads that connect farming communities, and the high-capacity urban highways that move their harvest and freight. The same crews build both, to the same standard, from subgrade to wearing surface.",
  heroPrimaryCta: { label: "Explore Projects", href: "#projects" },
  heroSecondaryCta: { label: "Browse Products", href: "#products" },
} as const;

export const nav = {
  links: [
    { label: "Urban Highways", href: "#urban-highways" },
    { label: "Rural Feeders", href: "#rural-feeders" },
    { label: "Products", href: "#products" },
    { label: "Projects", href: "#projects" },
    { label: "Construction quality", href: "#anatomy" },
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
  metrics: [
    { value: 850, suffix: "+ km", label: "Feeder & Urban Roads", decimals: 0 },
    { value: 99.4, suffix: "%", label: "Compaction Standard", decimals: 1 },
    { value: 24, suffix: "/7", label: "Asphalt & Quarry Supply", decimals: 0 },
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
    imageAlt: "Roundabout on a wide urban avenue in Kigali, with landscaped island, palms and motorcycles",
    dark: true,
    spanLarge: true,
    category: "Asphalt & Bitumen",
    specLabel: "See asphalt & bitumen",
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
    imageAlt: "Rural feeder road winding along a ridge through terraced hills in Rwanda, with a motorcycle in the distance",
    dark: false,
    category: "Aggregates & Base",
    specLabel: "See aggregates & base",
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
    imageAlt: "Motor grader cutting a red laterite road formation through terraced hills in Rwanda",
    dark: false,
    specLabel: "See the full catalogue",
  },
];

export type ProductCategory = "All Products" | "Asphalt & Bitumen" | "Aggregates & Base" | "Precast Concrete";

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
};

export const productCategories: ProductCategory[] = [
  "All Products",
  "Asphalt & Bitumen",
  "Aggregates & Base",
  "Precast Concrete",
];

export const products: Product[] = [
  {
    id: "hma-polymer",
    name: "Zeolf Hot-Mix Asphalt",
    category: "Asphalt & Bitumen",
    badge: "HMA & Polymer-Modified",
    summary:
      "Wearing course and binder mixes that resist rutting under heavy urban axle loads. Marshall stability tested for tropical heat.",
    image: "/images/hma-asphalt.webp",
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
  },
  {
    id: "bitumen-emulsions",
    name: "Bitumen Emulsions & Cutbacks",
    category: "Asphalt & Bitumen",
    badge: "CRS-1 / CRS-2 / MC-30",
    summary:
      "Rapid-setting tack coats, prime coats and surface-dressing binders for chip-seal roads, sprayed to the litre.",
    image: "/images/bitumen-drums.jpg",
    imageAlt: "Bitumen emulsion drums stacked on pallets in a plant yard",
    specs: [
      { label: "Grades", value: "CRS-1, CRS-2, MC-30" },
      { label: "Residue by distillation", value: "≥ 60% (CRS-2)" },
      { label: "Spray rate", value: "0.8–1.2 L/m² tack coat" },
      { label: "Storage", value: "Heated bulk tanks, 24/7" },
      { label: "Shelf life", value: "90 days sealed" },
    ],
    delivery: ["Bulk tanker, 10,000–30,000 L", "200 L drums", "IBC containers"],
    unit: "litres",
  },
  {
    id: "aggregates-base",
    name: "Crushed Stone Aggregates & Base",
    category: "Aggregates & Base",
    badge: "0/20 mm · 0/31.5 mm",
    summary:
      "Washed granite and basalt for sub-base, base course and concrete batching, crushed, screened and stockpiled by gradation.",
    image: "/images/aggregates-closeup.jpg",
    imageAlt: "Crushed granite aggregate stockpile of mixed gradation",
    specs: [
      { label: "Gradations", value: "0/20 mm, 0/31.5 mm, 20/40 mm" },
      { label: "Los Angeles abrasion", value: "≤ 30%" },
      { label: "Flakiness index", value: "≤ 25%" },
      { label: "CBR (soaked, 96 h)", value: "≥ 80%" },
      { label: "Moisture", value: "≤ 1.5% washed" },
    ],
    delivery: ["Tipper truck, 20–30 tons", "Bulk stockpile ex-quarry", "Site batching supply"],
    unit: "tons",
  },
  {
    id: "precast-drainage",
    name: "Precast Culverts, Kerbs & U-Drains",
    category: "Precast Concrete",
    badge: "Reinforced · Rapid Install",
    summary:
      "Reinforced box culverts, roadside kerbs and stormwater channels that go in straight off the truck, with no curing time on site.",
    image: "/images/precast-culverts.jpg",
    imageAlt: "Precast concrete box culverts and kerb units stacked in a plant yard",
    specs: [
      { label: "Box culverts", value: "600×600 mm to 3000×3000 mm" },
      { label: "Concrete class", value: "C30/37, reinforced" },
      { label: "Kerbs", value: "150×250 mm, 1 m units" },
      { label: "U-drains", value: "300×300 mm, 1 m units" },
      { label: "Install rate", value: "Up to 120 m/day per crew" },
    ],
    delivery: ["Flatbed delivery", "Crane offload on site", "Bulk call-off schedule"],
    unit: "units",
  },
  {
    id: "cold-mix-marking",
    name: "Cold-Mix Repair & Road Markings",
    category: "Asphalt & Bitumen",
    badge: "Instant-Set · High Retroreflectivity",
    summary:
      "Instant-set patching compound and thermoplastic road paint. A pothole is patched in minutes, and the markings stay visible in rain.",
    image: "/images/road-marking.jpg",
    imageAlt: "Crew painting thermoplastic road markings on new asphalt",
    specs: [
      { label: "Cold-mix", value: "Polymer-modified, instant-set" },
      { label: "Thermoplastic", value: "Hot-applied, 2.5–3 mm" },
      { label: "Retroreflectivity", value: "≥ 300 mcd/m²/lx (dry)" },
      { label: "Colours", value: "White, yellow, red, blue" },
      { label: "Packaging", value: "25 kg bags / 25 kg buckets" },
    ],
    delivery: ["Palletised, nationwide", "Same-week dispatch", "Crew application service"],
    unit: "bags",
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
  kind: "Urban Highway Modernization" | "Rural Agricultural Feeder Network";
  length: string;
  terrain: string;
  completion: string;
  summary: string;
  image: string;
  imageAlt: string;
};

export const projects: Project[] = [
  {
    id: "kigali-arterial",
    title: "Kigali Arterial Modernization",
    kind: "Urban Highway Modernization",
    length: "42 km",
    terrain: "Urban, 6 lanes",
    completion: "2025",
    summary:
      "Widened to six lanes with a polymer-modified wearing course, solar LED lighting along the corridor, and precast U-drains for stormwater.",
    image: "/images/urban-avenue.jpg",
    imageAlt: "Wide urban avenue in Kigali with a bridge crossing and solar street lighting",
  },
  {
    id: "northern-feeders",
    title: "Northern Agricultural Feeder Network",
    kind: "Rural Agricultural Feeder Network",
    length: "118 km",
    terrain: "Hilly terrain, 14 catchments",
    completion: "2024",
    summary:
      "All-weather chip-seal feeders linking 14 farming catchments, with box culverts, slope stabilisation and drainage built to take the wet season.",
    image: "/images/rural-corridor.jpg",
    imageAlt: "Finished laterite feeder road curving through green Rwandan hills",
  },
  {
    id: "hero-interchange",
    title: "Interchange & Expressway Link",
    kind: "Urban Highway Modernization",
    length: "18 km",
    terrain: "Interchange",
    completion: "2026",
    summary:
      "A grade-separated interchange, graded by GPS and compacted to the same standard as everything else we build, with hot-mix running from our plant around the clock.",
    image: "/images/interchange-aerial.jpg",
    imageAlt: "Aerial view of an interchange with a curved flyover ramp in Kigali",
  },
];

/** Each footer link carries its own target: a label is not an href. */
export const footerColumns = [
  {
    heading: "Infrastructure",
    links: [
      { label: "Urban Highways", href: "/#urban-highways" },
      { label: "Rural Feeders", href: "/#rural-feeders" },
      { label: "Earthworks & Grading", href: "/#earthworks" },
      { label: "Drainage & Culverts", href: "/#products" },
    ],
  },
  {
    heading: "Construction Products",
    links: [
      { label: "Hot-Mix Asphalt", href: "/products#hma-polymer" },
      { label: "Bitumen Emulsions", href: "/products#bitumen-emulsions" },
      { label: "Aggregates & Base", href: "/products#aggregates-base" },
      { label: "Precast Concrete", href: "/products#precast-drainage" },
    ],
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

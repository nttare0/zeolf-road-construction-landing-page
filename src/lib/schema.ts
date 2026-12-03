/**
 * Typed access to `seo.json` — the one file a person edits when a page, its
 * title, or a customer question changes.
 *
 * Keeping the crawlable facts in JSON rather than in TypeScript means the build
 * script can read the same file without a compiler step, and the app can import
 * it without a second copy. The sitemap, the structured data and the page
 * <head> are then all describing the same thing.
 */
import seo from "../config/seo.json";
import { products, productCategories, divisions, brand } from "../config/zeolfConfig";

type SeoPage = {
  path: string;
  title: string;
  description: string;
  changefreq: string;
  priority: string;
};

type SeoFaq = { question: string; answer: string };

const config = seo as { origin: string; siteName: string; pages: SeoPage[]; faq: SeoFaq[] };

/** Absolute canonical URL for a path ("/" or "/products"). */
export const canonical = (path: string) =>
  config.origin + (path === "/" ? "/" : path.replace(/\/+$/, ""));

export const pageSeo = (path: string): SeoPage | undefined =>
  config.pages.find((p) => p.path === path);

export const ORIGIN = config.origin;
export const SITE_NAME = config.siteName;
export const FAQ = config.faq;

/**
 * The organisation, described the way a search engine wants it: a name, a
 * canonical URL, the address it actually works from, and the things it sells.
 * `sameAs` was absent for as long as there were no verified profiles to point
 * at; the three accounts are now real, opened and checked, so they are listed —
 * it is how a crawler learns the X handle, the Instagram and the LinkedIn page
 * are this business and not three strangers with the same name.
 */
export function organisationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${ORIGIN}/#organisation`,
    name: brand.name,
    legalName: brand.legalName,
    url: `${ORIGIN}/`,
    sameAs: brand.social.map((account) => account.href),
    description:
      "Zeolf builds with advanced materials that connect communities: all-weather rural feeder roads, asphalt hardstands and access works, houses, sanitation and energy works, and the complex earth-derived materials they are built from — hot-mix asphalt, kaolin clay, coal fuel, coal chemical, diisopropanolamine and the HSP-12 waterproofing membrane — from Kigali across Rwanda and East Africa.",
    email: brand.email,
    telephone: brand.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: "KK31 Ave, Kicukiro",
      addressLocality: "Kigali",
      addressCountry: "RW",
    },
    areaServed: [
      { "@type": "Country", name: "Rwanda" },
      { "@type": "Place", name: "East Africa" },
    ],
    // Derived, not typed. The hand-written version of this list outlived three
    // products and told search engines the company works with materials it no
    // longer supplies.
    knowsAbout: [...divisions.map((d) => d.title), ...productCategories.slice(1)],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Road construction materials",
      itemListElement: productCategories.slice(1).map((cat) => ({
        "@type": "OfferCatalog",
        name: cat,
        itemListElement: products
          .filter((p) => p.category === cat)
          .map((p) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Product", name: p.name, description: p.summary },
          })),
      })),
    },
  };
}

/** The page itself, tied back to the organisation above. */
export function webPageSchema(path: string) {
  const page = pageSeo(path);
  return {
    "@context": "https://schema.org",
    "@type": path === "/" ? "WebSite" : "CollectionPage",
    "@id": `${canonical(path)}#webpage`,
    url: canonical(path),
    name: page?.title,
    description: page?.description,
    inLanguage: "en",
    isPartOf: { "@id": `${ORIGIN}/#organisation` },
    about: { "@id": `${ORIGIN}/#organisation` },
  };
}

/** Product line + the spec table, as structured data. */
export function productSchema(id: string, path = "/products") {
  const product = products.find((p) => p.id === id);
  if (!product) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${canonical(path)}#${product.id}`,
    name: product.name,
    description: product.summary,
    category: product.category,
    brand: { "@type": "Brand", name: brand.name },
    manufacturer: { "@id": `${ORIGIN}/#organisation` },
    // A line with no photograph publishes no image rather than the bare origin.
    ...(product.image ? { image: `${ORIGIN}${product.image}` } : {}),
    additionalProperty: product.specs.map((s) => ({
      "@type": "PropertyValue",
      name: s.label,
      value: s.value,
    })),
    // No price and no currency: every line is quoted on volume and haulage, and
    // publishing a number here would either be a guess or be contradicted by the
    // page. Schema.org allows an offer without one; a wrong price is worse.
    offers: {
      "@type": "Offer",
      availability: "https://schema.org/InStock",
      seller: { "@id": `${ORIGIN}/#organisation` },
      url: `${canonical(path)}#${product.id}`,
      priceSpecification: {
        "@type": "PriceSpecification",
        description: "Priced on volume and distance from the Kigali plant.",
      },
    },
  };
}

export function faqSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: config.faq.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}


/** The three divisions, as services performed by the organisation. */
export function servicesSchema() {
  return divisions.map((d) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${ORIGIN}/#${d.id}`,
    name: d.title,
    description: d.summary,
    serviceType: d.title,
    provider: { "@id": `${ORIGIN}/#organisation` },
    areaServed: [
      { "@type": "Country", name: "Rwanda" },
      { "@type": "Place", name: "East Africa" },
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: d.title,
      itemListElement: d.points.map((point) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: point },
      })),
    },
  }));
}

/** Breadcrumbs for a sub-page, starting at the homepage. */
export function breadcrumbSchema(path: string, label: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: brand.name, item: `${ORIGIN}/` },
      { "@type": "ListItem", position: 2, name: label, item: canonical(path) },
    ],
  };
}

/**
 * Page <head> management for a site with no router.
 *
 * Both pages are one HTML shell, so the shell's <title> and description are the
 * homepage's and every other page has to correct them on mount. That is fine for
 * a browser and bad for a crawler: Google renders JavaScript before it reads the
 * head, but most other crawlers, link unfurls and archive tools do not. So the
 * shell carries the homepage's tags statically (see index.html), and this module
 * rewrites the per-page ones — title, description, canonical, Open Graph,
 * Twitter card and JSON-LD — as soon as a page mounts.
 *
 * Every tag it writes is marked `data-seo`, so a second page mounting can remove
 * the first page's tags instead of stacking two descriptions in one document.
 */

type HeadSpec = {
  title: string;
  description: string;
  /** Absolute canonical URL. */
  canonical: string;
  /** Absolute URL of a social preview image. */
  image?: string;
  /** What that image shows, for anyone who cannot see it. */
  imageAlt?: string;
  type?: "website" | "article";
  /** Structured data blocks. Null entries are skipped. */
  jsonLd?: (object | null)[];
};

/**
 * The picture a link to this site shows before anyone opens it.
 *
 * A branded card rather than a photograph: a chat client renders it about
 * 400 px wide next to somebody's message, where a road reads as an anonymous
 * road and a product close-up as an anonymous product. The card is the mark
 * and the name, drawn by scripts/make-og-image.py from the same geometry the
 * navbar uses.
 */
export const OG_IMAGE = "/images/og-zeolf.png";
export const OG_IMAGE_ALT = "The Zeolf mark above the name ZEOLF and the line Connecting Every Horizon";

const marks = "data-seo";

function clearManaged() {
  document.head.querySelectorAll(`[${marks}]`).forEach((el) => el.remove());
}

/**
 * The static tags in index.html are marked the same way, so the first page to
 * mount adopts them (updating in place) instead of adding a second canonical
 * and a second og:title next to them.
 */
const adopt = () => document.head.querySelectorAll(`[${marks}]`);

function setMeta(attr: "name" | "property", key: string, content: string) {
  const existing = [...adopt()].find(
    (el) => el.tagName === "META" && el.getAttribute(attr) === key,
  );
  if (existing) {
    existing.setAttribute("content", content);
    return;
  }
  const el = document.createElement("meta");
  el.setAttribute(attr, key);
  el.setAttribute("content", content);
  el.setAttribute(marks, key);
  document.head.appendChild(el);
}

function setLink(rel: string, href: string) {
  const existing = [...adopt()].find((el) => el.tagName === "LINK" && el.getAttribute("rel") === rel);
  if (existing) {
    existing.setAttribute("href", href);
    return;
  }
  const el = document.createElement("link");
  el.setAttribute("rel", rel);
  el.setAttribute("href", href);
  el.setAttribute(marks, rel);
  document.head.appendChild(el);
}

export function applyHead({
  title,
  description,
  canonical,
  image,
  imageAlt,
  type = "website",
  jsonLd = [],
}: HeadSpec) {
  document.title = title;
  clearManaged();

  // The shell already has a description; replace it rather than adding a second.
  const existing = document.head.querySelector('meta[name="description"]');
  if (existing && !existing.hasAttribute(marks)) existing.remove();

  setMeta("name", "description", description);
  setLink("canonical", canonical);

  setMeta("property", "og:type", type);
  setMeta("property", "og:site_name", "Zeolf");
  setMeta("property", "og:title", title);
  setMeta("property", "og:description", description);
  setMeta("property", "og:url", canonical);
  setMeta("property", "og:locale", "en_RW");
  if (image) setMeta("property", "og:image", image);
  if (imageAlt) setMeta("property", "og:image:alt", imageAlt);

  setMeta("name", "twitter:card", image ? "summary_large_image" : "summary");
  setMeta("name", "twitter:title", title);
  setMeta("name", "twitter:description", description);
  if (image) setMeta("name", "twitter:image", image);
  if (imageAlt) setMeta("name", "twitter:image:alt", imageAlt);

  for (const block of jsonLd) {
    if (!block) continue;
    const el = document.createElement("script");
    el.type = "application/ld+json";
    el.setAttribute(marks, "jsonld");
    // A literal "<" inside a description would end the script element early.
    el.textContent = JSON.stringify(block).replace(/</g, "\\u003c");
    document.head.appendChild(el);
  }
}

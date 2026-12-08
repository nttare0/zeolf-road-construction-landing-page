// Give link unfurlers and non-JavaScript crawlers the contact page's own head.
// The body and bundled assets remain identical to the normal Vite SPA shell.
import { readFile, writeFile } from "node:fs/promises";

const seo = JSON.parse(await readFile("src/config/seo.json", "utf8"));
const contact = seo.pages.find((page) => page.path === "/contact");
if (!contact) throw new Error("Missing /contact SEO configuration");
const url = `${seo.origin}/contact`;
const image = `${seo.origin}/og-image.png`;
const esc = (value) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
let html = await readFile("dist/index.html", "utf8");

function replaceOne(pattern, replacement, label) {
  const matches = [...html.matchAll(new RegExp(pattern.source, `${pattern.flags.replaceAll("g", "")}g`))];
  if (matches.length !== 1) throw new Error(`Expected exactly one ${label}, found ${matches.length}`);
  html = html.replace(pattern, () => replacement);
}

replaceOne(/<title>[^<]*<\/title>/, `<title>${esc(contact.title)}</title>`, "title");
replaceOne(/<link\b[^>]*\brel="canonical"[^>]*>/, `<link data-seo rel="canonical" href="${esc(url)}" />`, "canonical");
const tags = [
  ["name", "description", contact.description],
  ["property", "og:title", contact.title],
  ["property", "og:description", contact.description],
  ["property", "og:url", url],
  ["name", "twitter:card", "summary_large_image"],
  ["name", "twitter:title", contact.title],
  ["name", "twitter:description", contact.description],
];
for (const [attribute, key, value] of tags) {
  const pattern = new RegExp(`<meta\\b[^>]*\\b${attribute}="${key}"[^>]*>`, "s");
  replaceOne(pattern, `<meta data-seo ${attribute}="${key}" content="${esc(value)}" />`, key);
}
const additions = [
  ["property", "og:image", image],
  ["property", "og:image:width", "1200"],
  ["property", "og:image:height", "630"],
  ["property", "og:image:alt", "Zeolf contact information and a paved project entrance"],
  ["name", "twitter:image", image],
  ["name", "twitter:image:alt", "Zeolf contact information and a paved project entrance"],
];
for (const [attribute, key] of additions) {
  if (new RegExp(`<meta\\b[^>]*\\b${attribute}="${key}"`).test(html)) throw new Error(`Duplicate ${key}`);
}
const extra = additions.map(([attribute, key, value]) => `    <meta data-seo ${attribute}="${key}" content="${esc(value)}" />`).join("\n");
html = html.replace("</head>", `${extra}\n  </head>`);
await writeFile("dist/contact.html", html);
console.log("[seo] wrote dist/contact.html with contact-specific metadata");

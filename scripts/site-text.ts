/**
 * A plain-text mirror of the site, written to `public/site.txt` by
 * `scripts/build-llms.mjs` during the build.
 *
 * Why this exists. Search engines render JavaScript; answer engines and crawlers
 * that people now paste links into mostly do not. This site is one HTML shell,
 * so a crawler that does not run the bundle sees the `<noscript>` paragraph and
 * nothing else — no spec tables, no divisions, no contact details. This module
 * produces the same facts as clean Markdown so there is always a URL that
 * answers in full: `/site.txt`.
 *
 * It imports the same config the pages render from, so it cannot go stale the
 * way a hand-written `llms.txt` would. Add a product and it appears here.
 *
 * Every fact in it is published on a page of the site. Nothing is written for a
 * crawler that a customer cannot read.
 */
import { brand, divisions, products, projects, productCategories } from "../src/config/zeolfConfig";
import seo from "../src/config/seo.json";

type Seo = {
  origin: string;
  pages: { path: string; title: string; description: string }[];
  faq: { question: string; answer: string }[];
};

const cfg = seo as Seo;
const origin = cfg.origin.replace(/\/+$/, "");
const abs = (path: string) => origin + (path === "/" ? "/" : path);
const row = (label: string, value: string) => `- **${label}:** ${value}`;

export function renderSiteText(): string {
  const out: string[] = [];

  out.push(`# ${brand.name} — ${brand.tagline}`);
  out.push("");
  out.push(
    `> ${brand.name} builds with advanced materials that connect communities — earth material turned into durable, high-end products for daily life: rural feeder roads and high-capacity urban highways, houses, sanitation and energy works, and the complex materials behind them. It supplies the earth-derived products they are built from — hot-mix asphalt, kaolin clay, coal fuel, coal chemical, diisopropanolamine and the HSP-12 waterproofing membrane — from Kigali across Rwanda and East Africa.`,
  );
  out.push("");
  // Deliberately duplication-free: an answer engine quoting this line should not
  // read "Zeolf Infrastructure Ltd.." back to somebody.
  out.push(`Registered as ${brand.legalName.replace(/\.$/, "")}. Based at ${brand.address}.`);
  out.push(`Contact: ${brand.email} or ${brand.phoneDisplay}.`);
  out.push("");
  out.push(`Site: ${abs("/")}`);
  out.push(`Catalogue: ${abs("/products")}`);
  out.push("");

  out.push("## What this site contains");
  out.push("");
  for (const page of cfg.pages) {
    out.push(`- [${page.title}](${abs(page.path)}) — ${page.description}`);
  }
  out.push("");

  out.push("## Divisions");
  out.push("");
  for (const d of divisions) {
    out.push(`### ${d.title}`);
    out.push("");
    out.push(d.summary);
    out.push("");
    for (const p of d.points) out.push(`- ${p}`);
    out.push("");
  }

  out.push("## Products");
  out.push("");
  out.push(
    `${products.length} product lines across ${productCategories.slice(1).join(", ")}. Every line is listed with its specification sheet at ${abs("/products")}.`,
  );
  out.push("");
  for (const p of products) {
    out.push(`### ${p.name}`);
    out.push("");
    out.push(`*${p.category} — ${p.badge}.*`);
    out.push("");
    out.push(`What it is: ${p.whatItIs}`);
    out.push("");
    out.push(`Where it is used: ${p.usedFor}`);
    out.push("");
    out.push(p.summary);
    out.push("");
    out.push("Specifications:");
    out.push("");
    for (const s of p.specs) out.push(`- ${s.label}: ${s.value}`);
    out.push("");
    out.push(`Page: ${abs("/products")}#${p.id}`);
    out.push("");
  }

  out.push("## How a road is built here");
  out.push("");
  out.push(
    "The pavement cross-section the site publishes, wearing surface down to formation. Urban highway: 50 mm polymer-modified wearing surface, 70 mm binder course, 200 mm crushed base, 150 mm sub-base, then compacted subgrade — 470 mm of bound pavement on a 20-year design.",
  );
  out.push("");
  out.push(`Diagram and layer detail: ${abs("/")}#anatomy`);
  out.push("");

  out.push("## Selected work");
  out.push("");
  for (const p of projects) {
    // The facts travel with the project (see Project.stats), so this line
    // cannot print "undefined" when a project is not measured in kilometres.
    const facts = p.stats.map((stat) => `${stat.label.toLowerCase()} ${stat.value.toLowerCase()}`).join(", ");
    out.push(`- **${p.title}** (${p.kind} — ${facts}) — ${p.summary}`);
  }
  out.push("");

  out.push("## Questions people ask");
  out.push("");
  for (const f of cfg.faq) {
    out.push(`**${f.question}**`);
    out.push("");
    out.push(f.answer);
    out.push("");
  }

  out.push("## Contact");
  out.push("");
  out.push(row("Company", brand.legalName));
  out.push(row("Email", brand.email));
  out.push(row("Phone", brand.phoneDisplay));
  out.push(row("Address", brand.address));
  out.push(row("Region served", brand.region));
  out.push(row("Site", abs("/")));
  out.push("");
  out.push(
    "Pricing is on volume and distance from the Kigali plant; the estimating team answers within one working day.",
  );
  out.push("");
  out.push("---");
  out.push("");
  out.push(
    "Generated from the site's own content files by scripts/build-llms.mjs. Every fact here is on a page listed above.",
  );
  out.push("");

  return out.join("\n");
}

/** The short index file convention, pointing at the full mirror. */
export function renderLlmsTxt(): string {
  return [
    `# ${brand.name}`,
    "",
    `> Road construction and infrastructure materials in Rwanda and East Africa.`,
    "",
    "This site publishes its full content as plain text, because crawlers that do",
    "not run JavaScript see very little of a single-page app.",
    "",
    "## Pages",
    "",
    ...cfg.pages.map((p) => `- [${p.title}](${abs(p.path)}): ${p.description}`),
    "",
    "## Everything, in one file",
    "",
    `- [${brand.name} — full content, divisions, products, specifications, contact](${abs("/site.txt")})`,
    "",
    "## Notes",
    "",
    "- Products are quoted on volume and haulage from the Kigali plant; no price list is published.",
    "- The catalogue lists every specification the company publishes for each line.",
    "- Project entries describe work delivered in Rwanda and East Africa.",
    "",
  ].join("\n");
}

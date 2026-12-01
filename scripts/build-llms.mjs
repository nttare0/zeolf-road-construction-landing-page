#!/usr/bin/env node
/**
 * Write public/site.txt and public/llms.txt from the site's own content.
 *
 * Run from the repo root, as part of `npm run build`:
 *   node scripts/build-llms.mjs
 *
 * The text itself is produced by `scripts/site-text.ts`, which imports the same
 * config the pages render from. Node cannot run TypeScript on its own and the
 * project has no bundler dependency outside Vite, so this script asks Vite to
 * bundle that one module to a temporary file and imports it. That keeps a single
 * source of truth: if a product's specs change, the plain-text mirror changes on
 * the next build, with no second copy to drift.
 */
import { build } from "vite";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const tmp = join(root, ".seo-tmp");
const outFile = join(tmp, "site-text.mjs");

async function bundle() {
  const result = await build({
    root,
    configFile: false,
    logLevel: "error",
    build: {
      write: false,
      minify: false,
      ssr: true,
      lib: {
        entry: resolve(root, "scripts/site-text.ts"),
        formats: ["es"],
        fileName: () => "site-text.mjs",
      },
      // One entry, one chunk: a stray dynamic import would otherwise split it.
      rollupOptions: { output: { codeSplitting: false } },
    },
  });
  // A single-output build returns one chunk; the lib name above only applies
  // when Vite writes to disk, so pick the JS chunk out of the result instead.
  const outputs = (Array.isArray(result) ? result : [result]).flatMap((r) => r.output ?? []);
  const chunk = outputs.find((o) => o.type === "chunk" && o.isEntry);
  if (!chunk) throw new Error("no bundle produced for scripts/site-text.ts");
  await mkdir(tmp, { recursive: true });
  await writeFile(outFile, chunk.code, "utf8");
}

async function main() {
  await bundle();
  // Cache-bust so a second run in the same process picks up new content.
  const mod = await import(`${pathToFileURL(outFile).href}?v=${Date.now()}`);

  const site = mod.renderSiteText();
  const llms = mod.renderLlmsTxt();

  if (!site.includes("## Products") || !site.includes("## Contact")) {
    throw new Error("[llms] generated text is missing its sections — refusing to write");
  }

  await mkdir(join(root, "public"), { recursive: true });
  await writeFile(join(root, "public/site.txt"), site, "utf8");
  await writeFile(join(root, "public/llms.txt"), llms, "utf8");

  const kb = (n) => `${(Buffer.byteLength(n) / 1024).toFixed(1)}kB`;
  console.log(`[llms] public/site.txt  ${kb(site)}`);
  console.log(`[llms] public/llms.txt  ${kb(llms)}`);

  await rm(tmp, { recursive: true, force: true });

  // --check: the files on disk must be what this run would write.
  if (process.argv.includes("--check")) {
    const onDisk = await readFile(join(root, "public/site.txt"), "utf8").catch(() => null);
    if (onDisk !== site) {
      console.error("[llms] public/site.txt is stale — rerun npm run llms");
      process.exitCode = 1;
    }
  }
}

main().catch(async (err) => {
  await rm(tmp, { recursive: true, force: true }).catch(() => {});
  console.error("[llms] failed:", err.message);
  process.exit(1);
});

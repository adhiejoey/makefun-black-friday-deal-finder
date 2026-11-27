// Black Friday Deal Finder — entry program (Node 22, standard library only).
//
// This program hands the static site in: it copies app/ and screenshots/
// from beside this file into the output directory (MAKEFUN_OUTPUT_DIR,
// default /output) and writes /output/dossier.json with the vendored
// make.fun library (vendor/makefun-frontend.ts, unchanged from the kit).
// It runs twice in the grader and both runs must write identical bytes,
// so every step below is deterministic: fixed copy order, no timestamps,
// no randomness, no network.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const appDir = join(here, "app");
const shotsDir = join(here, "screenshots");

function fail(message: string): never {
  throw new Error(`deal-finder main.ts: ${message}`);
}

// --- Guardrails: refuse to hand in a broken bundle instead of failing later.
if (!existsSync(join(appDir, "index.html"))) fail("app/index.html is missing");
if (!statSync(join(appDir, "index.html")).isFile()) fail("app/index.html is not a regular file");

const shotNames = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((name) => !name.startsWith(".")).sort()
  : [];
if (shotNames.length < 3 || shotNames.length > 4) {
  fail(`expected 3 or 4 screenshots, found ${shotNames.length}`);
}
for (const name of shotNames) {
  const path = join(shotsDir, name);
  if (!statSync(path).isFile()) fail(`screenshot ${name} is not a regular file`);
  if (statSync(path).size > 262144) fail(`screenshot ${name} is over the 256 KiB cap`);
}

// The site must be self-contained: no page, script or stylesheet may point
// at another origin. A quick textual sweep catches an accidental absolute
// URL in our own source files before the dossier is built.
const sourceFiles = ["index.html", "style.css", "app.js", "deals.js"];
for (const file of sourceFiles) {
  const text = readFileSync(join(appDir, file), "utf8");
  const hits = text.match(/https?:\/\/[^\s"'<>]+/g) ?? [];
  const bad = hits.filter((url) => !url.startsWith("https://www.amazon.com/s?") &&
    !url.startsWith("https://www.bestbuy.com/site/searchpage.jsp?") &&
    !url.startsWith("https://www.walmart.com/search?") &&
    !url.startsWith("https://www.target.com/s?") &&
    !url.startsWith("https://www.costco.com/CatalogSearch?") &&
    !url.startsWith("https://www.gamestop.com/search/?") &&
    !url.startsWith("https://direct.playstation.com/") &&
    !url.startsWith("https://make.fun/") &&
    // The favicon's inline SVG namespace identifier: an XML name, never fetched.
    url !== "http://www.w3.org/2000/svg");
  if (bad.length > 0) fail(`${file} contains an unexpected absolute URL: ${bad[0]}`);
}

// --- Copy the site and its screenshots into the output directory.
mkdirSync(outDir, { recursive: true });
cpSync(appDir, join(outDir, "app"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });
cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });

// --- Write the dossier the judge reads, with the gate's own caps.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, "dossier.json"), dossier);

// Regenerates data/pricing.js from data/pricing.json so the site works from file://
// Usage: node tools/build-data.mjs   (run after editing pricing.json)
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const here = dirname(fileURLToPath(import.meta.url));
const json = readFileSync(join(here, "..", "data", "pricing.json"), "utf8");
JSON.parse(json); // validate
const out = "/* AUTO-GENERATED from pricing.json by tools/build-data.mjs. Do not edit by hand. */\n" +
  "window.PRICING = " + json.trim() + ";\n";
writeFileSync(join(here, "..", "data", "pricing.js"), out);
console.log("Wrote data/pricing.js");

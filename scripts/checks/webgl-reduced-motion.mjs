// docs/adr/0006-motion-and-budgets.md, "One new static check".
//
// A file that creates a WebGL context draws continuously, so it must never start for a
// visitor who asked for reduced motion. The check: for every source file under apps/web
// that calls getContext("webgl…"), some file in the same folder must read
// prefers-reduced-motion (the launcher that decides whether to load the engine at all).
// Like the CSS check, this proves the test exists, not that it is right.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "apps", "web");
const SKIP = new Set(["node_modules", ".next", "public"]);
const failures = [];
let checked = 0;

function walk(dir) {
  const entries = readdirSync(dir, { withFileTypes: true });
  const sources = entries
    .filter((entry) => entry.isFile() && /\.(ts|tsx|js|jsx|mjs)$/.test(entry.name))
    .map((entry) => ({ name: entry.name, text: readFileSync(join(dir, entry.name), "utf8") }));
  const guarded = sources.some((file) => file.text.includes("prefers-reduced-motion"));

  for (const file of sources) {
    if (!/getContext\(\s*["'](webgl2?|experimental-webgl)["']/.test(file.text)) continue;
    checked += 1;
    if (!guarded) failures.push(join(dir, file.name));
  }
  for (const entry of entries) {
    if (entry.isDirectory() && !SKIP.has(entry.name)) walk(join(dir, entry.name));
  }
}

walk(ROOT);

if (failures.length > 0) {
  console.error("WebGL without a reduced-motion check in the same folder:");
  for (const file of failures) console.error(`  ${file}`);
  console.error("See docs/adr/0006-motion-and-budgets.md.");
  process.exit(1);
}
console.log(`WebGL reduced-motion check passed (${checked} WebGL file${checked === 1 ? "" : "s"} checked).`);

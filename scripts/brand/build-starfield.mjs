// Regenerates the site-wide starfield tile (docs/adr/0007, site artwork).
// Deterministic: the same seed always draws the same stars.
// Run: node scripts/brand/build-starfield.mjs apps/web/public/brand/starfield.svg
import fs from "node:fs";
let seed = 20261211;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const SIZE = 640;
let dots = "";
for (let i = 0; i < 70; i++) {
  const big = rnd() > 0.9;
  const r = big ? 0.9 : 0.45 + rnd() * 0.25;
  const o = (big ? 0.5 : 0.14 + rnd() * 0.3).toFixed(2);
  dots += `<circle cx="${(rnd() * SIZE).toFixed(1)}" cy="${(rnd() * SIZE).toFixed(1)}" r="${r.toFixed(2)}" opacity="${o}"/>`;
}
fs.writeFileSync(process.argv[2], `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}" fill="#f3eadb">${dots}</svg>\n`);

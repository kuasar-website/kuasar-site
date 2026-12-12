// Writes the four static images the home hero shows before, or instead of, the WebGL
// quasar (docs/adr/0006): apps/web/public/hero/quasar-{seed,final}-{wide,tall}.webp.
//
// They are screenshots of the real shader, so they only need regenerating when the shader
// or the hero's framing changes.
//
// Usage:
//   npm run build --workspace apps/web
//   npm run start --workspace apps/web -- --port 3101     (a production build: no dev badge)
//   node scripts/brand/build-hero-stills.mjs http://localhost:3101
//
// Needs Google Chrome with a GPU; set CHROME to its path if it is not in the default place.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const base = process.argv[2];
if (!base) throw new Error("Pass the address of a running production build.");

const root = join(import.meta.dirname, "../..");
const sharp = createRequire(join(root, "apps/web/package.json"))("sharp");
const chrome =
  process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const tmp = mkdtempSync(join(tmpdir(), "hero-stills-"));

// The hero is at most 58rem (928px) tall and leaves 4rem of the viewport free.
const SHAPES = {
  // A laptop: 1856 x 928, two to one.
  wide: { width: 1856, height: 928, viewport: 1000, scale: 1 },
  // A phone: 390 x 716 at double density. Chrome will not open a window this narrow,
  // so the page is loaded in a frame of that size.
  tall: { width: 390, height: 716, viewport: 780, scale: 2 },
};

for (const [name, form] of [["seed", 0], ["final", 1]]) {
  for (const [shape, { width, height, viewport, scale }] of Object.entries(SHAPES)) {
    const page = `${base}/en?still=${form}&bare`;
    const frame = join(tmp, `${name}-${shape}.html`);
    writeFileSync(
      frame,
      `<body style="margin:0;background:#000"><iframe src="${page}" style="border:0;display:block;width:${width}px;height:${viewport}px"></iframe>`,
    );
    const shot = join(tmp, `${name}-${shape}.png`);
    execFileSync(
      chrome,
      [
        "--headless=new",
        "--hide-scrollbars",
        `--force-device-scale-factor=${scale}`,
        `--window-size=${Math.max(width, 600)},${viewport}`,
        "--virtual-time-budget=9000",
        `--user-data-dir=${join(tmp, `profile-${name}-${shape}`)}`,
        `--screenshot=${shot}`,
        pathToFileURL(frame).href,
      ],
      { stdio: "ignore" },
    );
    const out = join(root, `apps/web/public/hero/quasar-${name}-${shape}.webp`);
    const info = await sharp(shot)
      .extract({ left: 0, top: 0, width: width * scale, height: height * scale })
      .webp({ quality: 76 })
      .toFile(out);
    console.log(`quasar-${name}-${shape}.webp ${info.width}x${info.height} ${info.size} B`);
    // Site artwork may not exceed 150 KB (docs/adr/0007).
    if (info.size > 150_000) throw new Error(`${out} is over 150 KB`);
  }
}

rmSync(tmp, { recursive: true, force: true });

// Builds the site artwork that comes from the team's source files (docs/adr/0007).
// The sources are not in git; pass the folder that holds them:
//
//   node scripts/brand/build-artwork.mjs <folder-with-source-files>
//
// - Single-colour marks become alpha masks (white where the artwork is), so CSS can draw
//   them in any colour with `mask`. The artwork is taken to be dark on a light ground;
//   an entry ending in `true` is the reverse, light artwork on a dark ground.
// - Mission patches become one 480 px WebP each. A round patch on a white background is
//   cut to its circle. A patch that is not round is cut along its own outline and given a
//   white border, like a die-cut sticker (`"outline"`), so it reads on the dark canvas.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const sharp = createRequire(join(root, "apps", "web", "package.json"))("sharp");
const source = process.argv[2];
if (!source) throw new Error("Pass the folder that holds the source artwork.");
const out = (...parts) => {
  const file = join(root, "apps", "web", "public", ...parts);
  mkdirSync(dirname(file), { recursive: true });
  return file;
};

const MARKS = [
  // The footer's KUASAR mark: a team member's drawing, white on black.
  ["dila-tasarım2.jpeg", ["brand", "kuasar-mark.webp"], 320, null, null, true],
  ["galactic-summit-logo.png", ["brand", "galactic-summit-26.webp"], 1100],
  // The lockup's drawing alone (clock tower and dish), without the year: the emblem of every edition.
  // The dish overhangs the first letter, so the crop also paints out the lettering's corner (`blank`).
  ["galactic-summit-logo.png", ["brand", "galactic-summit-mark.webp"], 420,
    { left: 50, top: 60, width: 730, height: 1300 }, { left: 690, top: 600, width: 200, height: 400 }],
];
// [source, mission id, circle as fractions of the width (centre x, centre y, radius) | "outline"]
const PATCHES = [
  ["kocbası-sticker3.png", "kocbasi", "outline"],
  ["MISSION ORIJIN-3C48.png", "orijin-3c48", [0.5, 0.497, 0.428]],
  ["MISSION ORIJIN-3C273.png", "orijin-3c273", [0.5, 0.497, 0.431]],
  ["MISSION TANK.png", "tank", null],
  ["rethink-food-challenge.png", "rethink-food-challenge", [0.5, 0.497, 0.447]],
];

for (const [file, target, width, crop, blank, light] of MARKS) {
  let whole = sharp(join(source, file));
  if (blank) {
    const paint = { create: { width: blank.width, height: blank.height, channels: 3, background: "#fff" } };
    whole = sharp(await whole.composite([{ input: paint, left: blank.left, top: blank.top }]).png().toBuffer());
  }
  const { data, info } = await sharp(crop ? await whole.extract(crop).png().toBuffer() : join(source, file))
    .ensureAlpha()
    .trim()
    .resize({ width })
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const luminance = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
    data[i + 3] = Math.round((light ? luminance : 1 - luminance) * data[i + 3]);
    data[i] = data[i + 1] = data[i + 2] = 255;
  }
  const result = await sharp(data, { raw: info }).webp({ quality: 90, alphaQuality: 90 }).toFile(out(...target));
  console.log(target.join("/"), `${result.width}x${result.height}`, `${result.size} B`);
}

for (const [file, id, circle] of PATCHES) {
  let image = sharp(join(source, file)).ensureAlpha();
  if (circle === "outline") {
    image = await dieCut(image);
  } else if (circle) {
    const { width, height } = await image.metadata();
    const [cx, cy, r] = circle.map((value) => value * width);
    const mask = Buffer.from(`<svg width="${width}" height="${height}"><circle cx="${cx}" cy="${cy}" r="${r}"/></svg>`);
    image = sharp(await image.composite([{ input: mask, blend: "dest-in" }]).png().toBuffer()).trim();
  }
  const result = await image
    .resize(480, 480, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 82 })
    .toFile(out("missions", id, "patch.webp"));
  console.log(`missions/${id}/patch.webp`, `${result.size} B`);
}

// Every pixel that can be reached from the corners without crossing a blocked one.
function reachable(width, height, blocked) {
  const reached = new Uint8Array(width * height);
  const stack = [0, width - 1, width * (height - 1), width * height - 1];
  while (stack.length) {
    const p = stack.pop();
    if (reached[p] || blocked(p)) continue;
    reached[p] = 1;
    const x = p % width;
    if (x > 0) stack.push(p - 1);
    if (x < width - 1) stack.push(p + 1);
    if (p >= width) stack.push(p - width);
    if (p < width * (height - 1)) stack.push(p + width);
  }
  return reached;
}

// Cuts a drawing in one saturated colour out of its plain background (white, black or
// both) and gives it a white border about 1/40 of the image wide. White that the drawing
// encloses stays white.
async function dieCut(image) {
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const count = width * height;
  const ink = (p) => Math.max(data[p * 4], data[p * 4 + 1], data[p * 4 + 2]) - Math.min(data[p * 4], data[p * 4 + 1], data[p * 4 + 2]) > 40;
  const outside = reachable(width, height, ink);
  const shape = Buffer.alloc(count);
  for (let p = 0; p < count; p++) shape[p] = outside[p] ? 0 : 255;
  // Blurring the shape and cutting the blur off low grows it evenly. Two steps, because
  // sharp runs `threshold` before `blur` when both are on one pipeline.
  const soft = await sharp(shape, { raw: { width, height, channels: 1 } }).blur(width / 85).raw().toBuffer({ resolveWithObject: true });
  const grown = await sharp(soft.data, { raw: soft.info }).threshold(60).extractChannel(0).raw().toBuffer();
  // Small gaps the border closes off would show the canvas through the sticker.
  const open = reachable(width, height, (p) => grown[p] > 0);
  for (let p = 0; p < count; p++) {
    if (!ink(p) || outside[p]) data[p * 4] = data[p * 4 + 1] = data[p * 4 + 2] = 255;
    data[p * 4 + 3] = open[p] ? 0 : 255;
  }
  return sharp(data, { raw: info }).trim();
}

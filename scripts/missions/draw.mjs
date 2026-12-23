// Builds the mission drawings from the measured data in ./data.
//
//   node scripts/missions/draw.mjs
//
// For each mission it reads <id>.measured.json (numbers from the CAD, written by
// measure.py) and <id>.drawing.json (part names, section joints and the livery, written
// by hand) and writes two flat SVGs to apps/web/public/missions/<id>/:
//   rocket.svg   the outside, in the rocket's own wrap
//   cutaway.svg  the same outline with the internal parts as named groups
// Units are millimetres. The nose points left, so lettering reads as it does on the wrap.
// Every part is a group with data-part="<part id>"; ids are prefixed with the mission id
// because several drawings are inlined on one page.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { drawMotor } from "./draw-motor.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const read = (name) => JSON.parse(readFileSync(join(here, "data", name), "utf8"));
const n = (v) => String(Math.round(v * 10) / 10);
const MAX_BYTES = 150 * 1024; // ADR 0007: committed artwork is at most 150 KB

// Cutaway colours are the site's tokens, with the hex as a fallback for the file opened alone.
const CUTAWAY_STYLE = `
.km-shell{fill:var(--color-surface-raised,#13141f);stroke:var(--color-ink-muted,#a09eaa)}
.km-fin{fill:var(--color-surface-inset,#1d1f2e);stroke:var(--color-ink-faint,#6f6e7d)}
.km-line{fill:none;stroke:var(--color-ink-faint,#6f6e7d)}
.km-structure,.km-sleeve{fill:var(--color-ink-faint,#6f6e7d)}
.km-case{fill:var(--color-border-strong,#474a61)}
.km-grain{fill:var(--color-state-live,#f05a2b)}
.km-chute{fill:var(--color-orbit-400,#8fa0f0)}
.km-chute2{fill:var(--color-orbit-500,#6d7fe0)}
.km-chute3{fill:var(--color-orbit-600,#4a599a)}
.km-recovery{fill:var(--color-ink-muted,#a09eaa)}
.km-bay{fill:var(--color-nebula-600,#67009e)}
.km-board{fill:var(--color-nebula-400,#bb86e6)}
.km-payload{fill:var(--color-ink,#f3eadb)}
.km-frame{fill:none;stroke:var(--color-ink,#f3eadb)}
.km-missing{fill:none;stroke:var(--color-ink-muted,#a09eaa);stroke-dasharray:6 5}
.km-shell,.km-fin,.km-line,.km-frame,.km-missing{stroke-width:1.25;vector-effect:non-scaling-stroke}
`.replace(/\n/g, "");

function wordmarkPaths() {
  const svg = readFileSync(join(root, "apps/web/public/brand/kuasar-wordmark.svg"), "utf8");
  const paths = [...svg.matchAll(/<path\b[^>]*>/g)]
    .filter((m) => /fill="(?!none)/.test(m[0]))
    .map((m) => m[0].match(/\sd="([^"]+)"/)[1]);
  if (paths.length < 6) throw new Error("wordmark: expected six filled letters");
  return paths;
}
const WORDMARK = { paths: wordmarkPaths(), x: 15, y: 11, w: 281.5, h: 101 };

// Block capitals in a 100 x 100 box, after the lettering on TANK's wrap.
const TANK_LETTERS = [
  "M0 0H100V26H64V100H36V26H0Z",
  "M0 100V22L22 0H78L100 22V100H72V70H28V100ZM28 46H72V26H28Z",
  "M0 100V0H28L72 56V0H100V100H72L28 44V100Z",
  "M0 0H28V38L66 0H100L56 46L100 100H68L36 62L28 70V100H0Z",
];

function rng(seed) {
  let s = seed * 2654435761;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

function rocket(id) {
  const m = read(`${id}.measured.json`);
  const d = read(`${id}.drawing.json`);
  const L = m.length;
  const R = m.bodyRadius;
  const X = (station) => L - station;
  const finR = Math.max(...m.fin.outline.map((p) => p[1]));
  const pad = 12;
  const viewBox = `${-pad} ${n(-finR - pad)} ${n(L + 2 * pad)} ${n(2 * (finR + pad))}`;

  const mirrored = (profile) => {
    const top = profile.map(([s, r]) => `${n(X(s))} ${n(-r)}`);
    const bottom = [...profile].reverse().map(([s, r]) => `${n(X(s))} ${n(r)}`);
    return `M${[...top, ...bottom].join("L")}Z`;
  };
  const sectionPath = (s) =>
    s.id === "nose" ? mirrored(m.nose.profile) : mirrored([[s.from, R], [s.to, R]]);
  const finPath = (sign) =>
    `M${m.fin.outline.map(([s, r]) => `${n(X(s))} ${n(sign * r)}`).join("L")}Z`;
  const rootChord = m.fin.outline.filter((p) => p[1] <= R + 0.5).map((p) => p[0]);
  const edgeFin = `<rect x="${n(X(Math.max(...rootChord)))}" y="-2.5" width="${n(Math.max(...rootChord) - Math.min(...rootChord))}" height="5"`;
  const rect = (from, to, y0, y1, extra = "") =>
    `<rect x="${n(X(Math.max(from, to)))}" y="${n(y0)}" width="${n(Math.abs(to - from))}" height="${n(y1 - y0)}"${extra}/>`;

  const marks = {
    band: (k) => rect(k.from, k.to, -R, R, ` fill="${k.fill}"`),
    checker: (k) => {
      const [y0, y1] = (k.y ?? [-1, 1]).map((f) => f * R);
      let path = "";
      const lo = Math.min(k.from, k.to);
      for (let i = 0; lo + i * k.cell < Math.max(k.from, k.to); i++)
        for (let j = 0; y0 + j * k.cell < y1; j++)
          if ((i + j) % 2 === 0) {
            const a = lo + i * k.cell;
            const b = Math.min(a + k.cell, Math.max(k.from, k.to));
            const t = y0 + j * k.cell;
            path += `M${n(X(b))} ${n(t)}H${n(X(a))}V${n(Math.min(t + k.cell, y1))}H${n(X(b))}Z`;
          }
      return `<path d="${path}" fill="${k.fill}"/>`;
    },
    key: (k) => {
      const w = Math.abs(k.to - k.from);
      const u = 38;
      const x0 = X(Math.max(k.from, k.to));
      let out = "";
      for (const c of [-46, 0, 46]) {
        const y0 = c - u / 2;
        const p = (fx, fy) => `${n(x0 + fx * w)} ${n(y0 + fy * u)}`;
        out += `<rect x="${n(x0)}" y="${n(y0)}" width="${n(w)}" height="${u}" fill="${k.fill}"/>`;
        out += `<path d="M${p(0.22, 1)}L${p(0.22, 0.22)}L${p(0.78, 0.22)}L${p(0.78, 0.78)}L${p(0.5, 0.78)}L${p(0.5, 0.5)}" fill="none" stroke="${k.line}" stroke-width="5"/>`;
      }
      return out;
    },
    wordmark: (k) => {
      const s = Math.abs(k.to - k.from) / WORDMARK.w;
      const tx = X(Math.max(k.from, k.to)) - WORDMARK.x * s;
      const ty = (k.side ?? 0) * R - (WORDMARK.y + WORDMARK.h / 2) * s;
      return `<g transform="translate(${n(tx)} ${n(ty)}) scale(${s.toFixed(3)})" fill="${k.fill}">${WORDMARK.paths.map((p) => `<path d="${p}"/>`).join("")}</g>`;
    },
    tank: (k) => {
      const len = Math.abs(k.to - k.from);
      const gap = 6;
      const w = (len - 3 * gap) / 4;
      const h = 46;
      const x0 = X(Math.max(k.from, k.to));
      return TANK_LETTERS.map(
        (p, i) =>
          `<path transform="translate(${n(x0 + i * (w + gap))} ${n(-h / 2)}) scale(${(w / 100).toFixed(3)} ${(h / 100).toFixed(3)})" d="${p}" fill="${k.fill}" fill-rule="evenodd"/>`,
      ).join("");
    },
    flames: (k) => {
      const rnd = rng(k.seed);
      const xb = X(k.from);
      const reach = X(k.to) - xb;
      const count = 4;
      const w = (2 * R) / count;
      const at = (f) => n(xb + reach * f);
      let path = `M${at(-0.2)} ${n(-R - 6)}L${at(0.12)} ${n(-R - 6)}`;
      let drops = "";
      for (let i = 0; i < count; i++) {
        const y0 = -R + i * w;
        const h = 0.55 + rnd() * 0.45;
        const tip = y0 + w * (0.25 + rnd() * 0.5);
        const curl = w * (rnd() - 0.5) * 2.2;
        const valley = 0.08 + rnd() * 0.22;
        path += `C${at(h * 0.35)} ${n(y0 - w * 0.12)} ${at(h * 0.75)} ${n(tip + curl - w * 0.28)} ${at(h)} ${n(tip)}`;
        path += `C${at(h * 0.82)} ${n(tip + curl * 0.3 + w * 0.5)} ${at(h * 0.38)} ${n(y0 + w * 1.04)} ${at(valley)} ${n(y0 + w)}`;
        if (i % 2 === 1) {
          const dx = h + 0.08 + rnd() * 0.1;
          const dy = tip + curl * 0.5;
          drops += `M${at(dx)} ${n(dy)}q${n(reach * 0.07)} ${n(-w * 0.12)} ${n(reach * 0.12)} ${n(w * 0.05)}q${n(-reach * 0.06)} ${n(w * 0.16)} ${n(-reach * 0.12)} ${n(-w * 0.05)}Z`;
        }
      }
      path += `L${at(-0.2)} ${n(R + 6)}Z`;
      return `<path d="${path}${drops}" fill="${k.fill}" stroke="${k.line}" stroke-width="4" stroke-linejoin="round"/>`;
    },
  };

  const clipDefs = d.sections
    .map((s) => `<clipPath id="${id}-clip-${s.id}"><path d="${sectionPath(s)}"/></clipPath>`)
    .join("");
  const tail = (cls) =>
    d.tail.map((t) => `<path d="${mirrored(t.profile)}"${cls ? ` class="${cls}"` : ` fill="${t.fill}"`}/>`).join("");

  // --- the outside
  const liv = d.livery;
  let outside = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"><defs>${clipDefs}</defs>`;
  outside += `<g id="${id}-fins" data-part="fins"><path d="${finPath(-1)}" fill="${liv.fin}"/><path d="${finPath(1)}" fill="${liv.fin}"/></g>`;
  outside += `<g id="${id}-tail" data-part="tail">${tail()}</g>`;
  for (const s of d.sections) {
    const own = liv.marks.filter((k) => k.section === s.id);
    outside += `<g id="${id}-${s.id}" data-part="${s.id}" clip-path="url(#${id}-clip-${s.id})"><path d="${sectionPath(s)}" fill="${liv.base[s.id]}"/>${own.map((k) => marks[k.type](k)).join("")}</g>`;
  }
  outside += `<g id="${id}-fin-edge" data-part="fins">${edgeFin} fill="${liv.finEdge}"/></g></svg>\n`;

  // --- the cutaway
  const part = (p) => {
    // a part the CAD file does not hold is an outline, never a filled shape
    if (p.cad === false) return rect(p.from, p.to, -p.r, p.r, ` class="km-missing" rx="6"`);
    const rx = (f) => ` rx="${n(f)}"`;
    const cls = (c) => ` class="${c}"`;
    switch (p.kind) {
      case "motor": {
        const start = p.from + (p.nozzle ?? 0);
        const noz = p.nozzle ? p.nozzle : 46;
        const nozzle = `<path d="M${n(X(start + (p.nozzle ? 0 : noz)))} ${n(-p.r * 0.42)}L${n(X(start - (p.nozzle ? noz : 0)))} ${n(-p.r * 0.9)}V${n(p.r * 0.9)}L${n(X(start + (p.nozzle ? 0 : noz)))} ${n(p.r * 0.42)}Z" class="km-structure"/>`;
        return (
          rect(start, p.to, -p.r, p.r, cls("km-case") + rx(6)) +
          rect(start + noz + 24, p.to - 40, -p.r * 0.5, p.r * 0.5, cls("km-grain") + rx(4)) +
          nozzle
        );
      }
      case "structure":
        return p.hole
          ? rect(p.from, p.to, -p.r, -p.hole, cls("km-structure")) + rect(p.from, p.to, p.hole, p.r, cls("km-structure"))
          : rect(p.from, p.to, -p.r, p.r, cls("km-structure"));
      case "sleeve": {
        if (p.taper) {
          const a = X(p.from), b = X(p.taperTo ?? p.to);
          return `<path d="M${n(a)} ${n(-p.taper)}L${n(b)} ${n(-p.r)}M${n(a)} ${n(p.taper)}L${n(b)} ${n(p.r)}" class="km-line"/>`;
        }
        return rect(p.from, p.to, -p.r, -p.r + 3.5, cls("km-sleeve")) + rect(p.from, p.to, p.r - 3.5, p.r, cls("km-sleeve"));
      }
      case "chute":
      case "chute2":
      case "chute3":
        return rect(p.from, p.to, -p.r, p.r, cls(`km-${p.kind}`) + rx(p.r * 0.42));
      case "recovery": {
        const mid = (p.from + p.to) / 2;
        return (
          rect(p.from, p.to, -p.r, -p.r * 0.35, cls("km-recovery") + rx(5)) +
          rect(p.from, p.to, p.r * 0.35, p.r, cls("km-recovery") + rx(5)) +
          `<circle cx="${n(X(mid))}" cy="0" r="${n(p.r * 0.22)}" class="km-frame"/>`
        );
      }
      case "avionics": {
        const len = p.to - p.from;
        return (
          rect(p.from, p.from + 15, -p.r - 3, p.r + 3, cls("km-structure")) +
          rect(p.to - 15, p.to, -p.r - 3, p.r + 3, cls("km-structure")) +
          rect(p.from + 22, p.to - 22, -p.r * 0.72, p.r * 0.72, cls("km-bay") + rx(4)) +
          rect(p.from + len * 0.16, p.from + len * 0.5, -p.r * 0.5, -p.r * 0.08, cls("km-board") + rx(2)) +
          rect(p.from + len * 0.56, p.from + len * 0.84, -p.r * 0.5, p.r * 0.18, cls("km-board") + rx(2)) +
          rect(p.from + len * 0.16, p.from + len * 0.5, p.r * 0.12, p.r * 0.5, cls("km-board") + rx(2))
        );
      }
      case "payload": {
        const frame =
          rect(p.from, p.from + 9, -p.r * 0.72, p.r * 0.72, cls("km-payload")) +
          rect(p.to - 9, p.to, -p.r * 0.72, p.r * 0.72, cls("km-payload")) +
          `<path d="M${n(X(p.from))} ${n(-p.r * 0.72)}H${n(X(p.to))}M${n(X(p.from))} ${n(p.r * 0.72)}H${n(X(p.to))}" class="km-frame"/>`;
        if (!p.wheel) return frame + rect(p.from + 30, p.to - 30, -p.r * 0.45, p.r * 0.45, cls("km-payload") + rx(4));
        return (
          frame +
          rect(p.wheel[0], p.wheel[1], -p.wheel[2], p.wheel[2], cls("km-payload") + rx(2)) +
          rect(p.drive[0], p.drive[1], -p.drive[2], p.drive[2], cls("km-recovery")) +
          rect(p.from + 20, p.from + 120, -p.r * 0.4, p.r * 0.4, cls("km-recovery") + rx(3))
        );
      }
      case "missing":
        return rect(p.from, p.to, -p.r, p.r, cls("km-missing") + rx(6));
      default:
        throw new Error(`${id}: unknown part kind ${p.kind}`);
    }
  };
  let cutaway = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"><style>${CUTAWAY_STYLE}</style>`;
  cutaway += `<g id="${id}-cut-fins" data-part="fins"><path d="${finPath(-1)}" class="km-fin"/><path d="${finPath(1)}" class="km-fin"/></g>`;
  cutaway += `<g id="${id}-cut-shell" data-part="shell">${tail("km-shell")}${d.sections.map((s) => `<path d="${sectionPath(s)}" class="km-shell" data-part="${s.id}"/>`).join("")}</g>`;
  for (const p of d.parts) cutaway += `<g id="${id}-part-${p.id}" data-part="${p.id}" class="km-part">${part(p)}</g>`;
  cutaway += `</svg>\n`;

  // self-check: every part sits inside the rocket, and no two part ids collide
  const ids = new Set();
  for (const p of d.parts) {
    if (ids.has(p.id)) throw new Error(`${id}: part id ${p.id} used twice`);
    ids.add(p.id);
    if (p.from < 0 || p.to > L || p.from >= p.to) throw new Error(`${id}: part ${p.id} is outside 0..${L}`);
    // a part that names its CAD bodies must sit where the measurement puts them
    if (p.bodies) {
      const found = p.bodies.map((b) => m.bodies.find((q) => q.id === b));
      if (found.includes(undefined)) throw new Error(`${id}: part ${p.id} names a body that is not in the measured file`);
      const from = Math.min(...found.map((q) => q.from));
      const to = Math.max(...found.map((q) => q.to));
      if (Math.abs(from - p.from) > 2 || Math.abs(to - p.to) > 2)
        throw new Error(`${id}: part ${p.id} is drawn at ${p.from}..${p.to} but measures ${from}..${to}`);
    }
  }
  // what the mission page needs to place a numbered marker on each part
  const [vx, vy, vw, vh] = viewBox.split(" ").map(Number);
  const round = (v) => Math.round(v * 1000) / 1000;
  const page = {
    kind: "rocket",
    viewBox: viewBox.split(" ").map(Number),
    sectionViewBox: viewBox.split(" ").map(Number),
    parts: d.parts
      .filter((p) => p.kind !== "structure")
      .map((p) => ({ id: p.id, at: round((X((p.from + p.to) / 2) - vx) / vw), depth: round((-p.r - vy) / vh), en: p.en, tr: p.tr, inCad: p.cad !== false && p.kind !== "missing" }))
      .sort((a, b) => a.at - b.at),
  };
  return { files: { "rocket.svg": outside, "cutaway.svg": cutaway }, page };
}

const out = {
  tank: rocket("tank"),
  "orijin-3c273": rocket("orijin-3c273"),
  "orijin-3c48": rocket("orijin-3c48"),
  kocbasi: drawMotor(read("kocbasi.drawing.json"), CUTAWAY_STYLE),
};
for (const [id, { files, page }] of Object.entries(out)) {
  // index.json's "drawing" field is written here, never by hand (design/content-model.md)
  const indexPath = join(root, "content/missions", id, "index.json");
  const index = JSON.parse(readFileSync(indexPath, "utf8"));
  writeFileSync(indexPath, `${JSON.stringify({ ...index, drawing: page }, null, 2)}\n`);
  const dir = join(root, "apps/web/public/missions", id);
  mkdirSync(dir, { recursive: true });
  for (const [name, svg] of Object.entries(files)) {
    if (Buffer.byteLength(svg) > MAX_BYTES) throw new Error(`${id}/${name} is over 150 KB`);
    writeFileSync(join(dir, name), svg);
    console.log(`${id}/${name}`.padEnd(28), `${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
  }
}

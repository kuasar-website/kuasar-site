// Koçbaşı is a motor, not a rocket. Three flat drawings from kocbasi.drawing.json:
//   rocket.svg   the motor on its static-fire stand (the stand is from the report's figures)
//   motor.svg    the motor alone, for the true-scale line-up
//   cutaway.svg  a section along the motor's axis, each part a named group
// "rings" are [from, to, inner radius, outer radius], "poly" is a closed half-profile of
// [station, radius] mirrored about the axis, "boxes" are [from, to, y0, y1] for what sits
// off the axis (pressure taps, the stand). Millimetres; the oxidiser enters from the left.
const n = (v) => String(Math.round(v * 10) / 10);

export function drawMotor(d, style) {
  const box = ([a, b, y0, y1], attr) => `<rect x="${n(a)}" y="${n(y0)}" width="${n(b - a)}" height="${n(y1 - y0)}"${attr}/>`;
  const svg = (view, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view.join(" ")}">${body}</svg>\n`;
  const standGroup = (s) =>
    `<g id="kocbasi-stand-${s.id}" data-part="${s.id}">${s.boxes.map((b) => box(b, ` fill="${s.fill}"`)).join("")}</g>`;

  let motor = "";
  for (const p of d.parts.filter((q) => q.ext)) {
    const shapes = [
      ...(p.rings ?? []).map(([a, b, , r]) => box([a, b, -r, r], ` fill="${p.ext}"`)),
      ...(p.boxes ?? []).map((b) => box(b, ` fill="${p.ext}"`)),
    ];
    motor += `<g id="kocbasi-${p.id}" data-part="${p.id}">${shapes.join("")}</g>`;
  }
  const behind = d.stand.filter((s) => !s.front).map(standGroup).join("");
  const front = d.stand.filter((s) => s.front).map(standGroup).join("");

  let section = `<style>${style}</style>`;
  for (const p of d.parts) {
    // a part the CAD file does not hold is an outline, never a filled shape
    const cls = ` class="km-${p.cad === false ? "missing" : p.kind}"`;
    const shapes = [];
    if (p.poly) {
      for (const sign of [-1, 1]) shapes.push(`<path d="M${p.poly.map(([s, r]) => `${n(s)} ${n(sign * r)}`).join("L")}Z"${cls}/>`);
    } else {
      for (const [a, b, r0, r1] of p.rings ?? []) shapes.push(box([a, b, -r1, -r0], cls), box([a, b, r0, r1], cls));
    }
    for (const b of p.boxes ?? []) shapes.push(box(b, cls));
    section += `<g id="kocbasi-part-${p.id}" data-part="${p.id}" class="km-part">${shapes.join("")}</g>`;
  }
  const [vx, vy, vw, vh] = d.sectionView;
  const round = (v) => Math.round(v * 1000) / 1000;
  const page = {
    kind: "motor",
    viewBox: d.view,
    sectionViewBox: d.sectionView,
    parts: d.parts
      .map((p) => ({ id: p.id, at: round((p.mark[0] - vx) / vw), depth: round((-p.mark[1] - vy) / vh), en: p.en, tr: p.tr, inCad: p.cad !== false }))
      .sort((a, b) => a.at - b.at),
  };
  return {
    files: {
      "rocket.svg": svg(d.view, behind + motor + front),
      "motor.svg": svg(d.motorView, motor),
      "cutaway.svg": svg(d.sectionView, section),
    },
    page,
  };
}

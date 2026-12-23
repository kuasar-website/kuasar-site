/**
 * The mission drawings are site artwork in `public/missions/<id>/` (docs/adr/0007). A page
 * that labels or animates a drawing needs it as markup in the HTML, not behind an `<img>`,
 * so it is read here at build time. Nothing reaches the client but the markup itself.
 */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ARTWORK_DIR = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
  "public",
  "missions",
);

export type MissionArtwork = "rocket" | "cutaway" | "motor";

export function loadMissionArtwork(missionId: string, artwork: MissionArtwork): string {
  if (!/^[a-z0-9-]+$/.test(missionId)) {
    throw new Error(`Mission "${missionId}": not a mission id`);
  }
  const svg = readFileSync(join(ARTWORK_DIR, missionId, `${artwork}.svg`), "utf8").trim();
  if (!svg.startsWith("<svg ")) {
    throw new Error(`Mission "${missionId}": ${artwork}.svg is not an SVG`);
  }
  // The figure around it carries the name; the drawing itself is decoration to a screen reader.
  return svg.replace("<svg ", '<svg aria-hidden="true" focusable="false" ');
}

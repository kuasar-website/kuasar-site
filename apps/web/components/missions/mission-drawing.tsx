import type { CSSProperties } from "react";

import { loadMissionArtwork } from "@/lib/content/mission-artwork";
import type { MissionDrawing as Drawing } from "@/lib/content/missions";

import { MISSION_COPY } from "./content";
import { placeMarkers, type MissionView } from "./model";
import styles from "./mission-page.module.css";

/** The drawing's own proportions, for the stylesheet to size and turn it with. */
function ratio([, , width, height]: Drawing["viewBox"]): CSSProperties {
  return { "--drawing-w": width, "--drawing-h": height } as CSSProperties;
}

/**
 * The outside of the mission: the rocket in its wrap, or the motor on its stand.
 * The SVG is server-rendered markup. A rocket lies along the page on wide screens and
 * stands nose up on phones; the stylesheet turns it, the markup is the same.
 */
export function MissionDrawing({
  mission,
  drawing,
}: {
  readonly mission: MissionView;
  readonly drawing: Drawing;
}) {
  return (
    <div
      aria-label={MISSION_COPY[mission.locale].drawingAlt(mission.name, drawing.kind)}
      className={styles.stage}
      dangerouslySetInnerHTML={{ __html: loadMissionArtwork(mission.id, "rocket") }}
      role="img"
      style={ratio(drawing.viewBox)}
    />
  );
}

/** A marker needs about this much of the drawing's length to itself. */
const MARKER_GAP = 0.035;

/** The cutaway, with a numbered marker over each part and the same numbers in a list. */
export function MissionCutaway({
  mission,
  drawing,
}: {
  readonly mission: MissionView;
  readonly drawing: Drawing;
}) {
  const copy = MISSION_COPY[mission.locale];
  const markers = placeMarkers(drawing.parts, MARKER_GAP);
  const rows = Math.max(...markers.map((marker) => marker.row)) + 1;
  const hasOutline = markers.some((marker) => !marker.inCad);

  return (
    <div
      className={styles.cutaway}
      style={{ ...ratio(drawing.sectionViewBox), "--marker-rows": rows } as CSSProperties}
    >
      <div aria-hidden="true" className={styles.markers}>
        {markers.map((marker) => (
          <span
            className={styles.marker}
            key={marker.id}
            style={
              { "--at": marker.at, "--depth": marker.depth, "--row": marker.row } as CSSProperties
            }
          >
            {String(marker.number).padStart(2, "0")}
          </span>
        ))}
      </div>
      <div
        aria-label={copy.cutawayAlt(mission.name, drawing.kind)}
        className={styles.stage}
        dangerouslySetInnerHTML={{ __html: loadMissionArtwork(mission.id, "cutaway") }}
        role="img"
        style={ratio(drawing.sectionViewBox)}
      />
      <div className={styles.legend}>
        <ol aria-label={copy.partsTitle}>
          {markers.map((marker) => (
            <li key={marker.id}>
              <span aria-hidden="true" className={styles.number}>
                {String(marker.number).padStart(2, "0")}
              </span>
              <span>
                {marker[mission.locale]}
                {marker.inCad ? null : <sup aria-hidden="true">*</sup>}
                {marker.inCad ? null : <span className={styles["sr-only"]}> ({copy.notInCad})</span>}
              </span>
            </li>
          ))}
        </ol>
        {hasOutline ? (
          <p aria-hidden="true" className={styles.footnote}>
            * {copy.notInCad}
          </p>
        ) : null}
      </div>
    </div>
  );
}

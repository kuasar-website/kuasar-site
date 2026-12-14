import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

import { AssemblyScene } from "@/app/[locale]/(missions)/_assembly/assembly-scene";
import { ActionLink } from "@/components/ui/action-link";
import { Section } from "@/components/ui/section";
import { loadMissionArtwork } from "@/lib/content/mission-artwork";
import type { Locale } from "@/lib/i18n/segments";

import { MISSION_COPY } from "./content";
import { formatLength } from "./mission-ledger";
import { missionViews, type MissionView } from "./model";
import styles from "./mission-archive.module.css";

/** The rocket in the scene: the newest one that launched (owner's decision, 2026-12-14). */
const SCENE_MISSION = "tank";

/** Which part of the scene rocket each of the brief's four labels points at. */
const LABEL_PARTS = {
  propulsion: "motor",
  avionics: "avionics",
  software: "payload",
  structures: "coupler",
} as const;

function ratio([, , width, height]: readonly number[]): CSSProperties {
  return { "--drawing-w": width, "--drawing-h": height } as CSSProperties;
}

/**
 * The archive's signature: the page header and the scene rocket, complete and assembled
 * in the HTML. The
 * client wrapper animates this markup on wide screens with motion allowed; everywhere
 * else this still drawing is the whole thing.
 */
function Assembly({
  mission,
  children,
}: {
  readonly mission: MissionView;
  readonly children: ReactNode;
}) {
  const copy = MISSION_COPY[mission.locale].archive;
  const drawing = mission.facts.drawing;

  if (!drawing) return children;

  const at = (part: string) =>
    drawing.parts.find((candidate) => candidate.id === part)?.at;

  return (
    <AssemblyScene className={styles.scene}>
      <div className={styles.screen} data-stage="">
        {children}
        <div className={styles.stage}>
          <ol className={styles.messages}>
            {copy.sceneMessages.map((message) => (
              <li className={styles.message} data-message="" key={message}>
                {message}
              </li>
            ))}
          </ol>
          <div
            className={styles.rocket}
            data-rocket=""
            style={ratio(drawing.viewBox)}
          >
            <div className={styles.turn} data-turn="">
              <div
                className={styles.inside}
                dangerouslySetInnerHTML={{
                  __html: loadMissionArtwork(mission.id, "cutaway"),
                }}
                data-layer="inside"
              />
              <div
                aria-label={copy.sceneAlt}
                className={styles.skin}
                dangerouslySetInnerHTML={{
                  __html: loadMissionArtwork(mission.id, "rocket"),
                }}
                data-layer="skin"
                role="img"
              />
              <span className={styles.flame} data-flame="" />
            </div>
            <ul aria-hidden="true" className={styles.labels}>
              {(Object.keys(LABEL_PARTS) as (keyof typeof LABEL_PARTS)[]).map(
                (name) => (
                  <li
                    data-label={name}
                    key={name}
                    style={
                      { "--at": at(LABEL_PARTS[name]) ?? 0.5 } as CSSProperties
                    }
                  >
                    {copy.sceneLabels[name]}
                  </li>
                ),
              )}
            </ul>
          </div>
        </div>
      </div>
    </AssemblyScene>
  );
}

/** One row per mission, newest first. A new mission is one more row; nothing here changes. */
function MissionRows({
  missions,
}: {
  readonly missions: readonly MissionView[];
}) {
  const copy = MISSION_COPY[missions[0].locale];

  return (
    <ol className={styles.rows}>
      {missions.map((mission) => (
        <li
          className={styles.row}
          key={mission.id}
          style={
            mission.facts.accent
              ? ({ "--mission-accent": mission.facts.accent } as CSSProperties)
              : undefined
          }
        >
          {/* Site artwork (docs/adr/0007): a plain image, not the media-host loader. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt=""
            className={styles.patch}
            height={480}
            loading="lazy"
            src={mission.facts.patch}
            width={480}
          />
          <div className={styles["row-body"]}>
            <p className={styles.designation}>
              <span>{mission.facts.year}</span>
              {mission.facts.competition ? (
                <span lang="en">{mission.facts.competition}</span>
              ) : null}
              <span>{copy.statuses[mission.facts.status]}</span>
            </p>
            <h3>
              <Link href={mission.href}>{mission.name}</Link>
            </h3>
            <p className={styles.summary}>{mission.summary}</p>
          </div>
          <ActionLink
            aria-label={copy.openMission(mission.name)}
            href={mission.href}
            variant="text"
          >
            {copy.archive.details}
          </ActionLink>
        </li>
      ))}
    </ol>
  );
}

/**
 * The four at one scale, oldest to newest. A motor 213 mm long is a speck beside a
 * three-metre rocket, so it stands at true scale and is also shown magnified, with the
 * factor stated.
 */
function ScaleLineUp({
  missions,
}: {
  readonly missions: readonly MissionView[];
}) {
  const copy = MISSION_COPY[missions[0].locale].archive;
  const drawn = [...missions]
    .reverse()
    .filter((mission) => mission.facts.drawing);
  const longest = Math.max(
    ...drawn.map((mission) => mission.facts.specs.lengthMm ?? 0),
  );

  return (
    <ul
      className={styles.lineup}
      style={{ "--longest": longest } as CSSProperties}
    >
      {drawn.map((mission) => {
        const drawing = mission.facts.drawing!;
        const isMotor = drawing.kind === "motor";
        // The motor alone, without its stand, has the section drawing's proportions.
        const box = isMotor ? [0, 0, 238, 240] : drawing.viewBox;
        const svg = loadMissionArtwork(
          mission.id,
          isMotor ? "motor" : "rocket",
        );

        return (
          <li
            className={styles.entry}
            data-kind={drawing.kind}
            key={mission.id}
          >
            {isMotor ? (
              <div aria-hidden="true" className={styles.inset}>
                <div
                  dangerouslySetInnerHTML={{ __html: svg }}
                  style={ratio(box)}
                />
                <small>{copy.magnified}</small>
              </div>
            ) : null}
            <div
              aria-label={copy.scaleAlt(mission.name)}
              className={styles.figure}
              dangerouslySetInnerHTML={{ __html: svg }}
              role="img"
              style={ratio(box)}
            />
            <p>
              <strong>{mission.name}</strong>
              {mission.facts.specs.lengthMm ? (
                <span>
                  {formatLength(
                    mission.facts.specs.lengthMm,
                    mission.locale,
                    isMotor,
                  )}
                </span>
              ) : null}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

export function MissionArchivePage({ locale }: { readonly locale: Locale }) {
  const copy = MISSION_COPY[locale];
  const missions = missionViews(locale);
  const sceneMission = missions.find((mission) => mission.id === SCENE_MISSION);

  return (
    <div className={styles.page}>
      {/* The page's header is part of the scene's screen, so the pinned screen is the
          first thing on the page and nothing has to scroll before the scene starts. */}
      <Assembly mission={sceneMission ?? missions[0]}>
        <header className={styles.header} data-scene-header="">
          <p className={styles.label}>{copy.archive.label}</p>
          <h1>{copy.archive.headline}</h1>
          <p className={styles.lede}>{copy.archive.lede}</p>
        </header>
      </Assembly>

      {missions.length > 0 ? (
        <>
          <Section
            headline={copy.archive.listHeadline}
            label={copy.archive.listLabel}
          >
            <div data-split-headline="">
              <MissionRows missions={missions} />
            </div>
          </Section>
          <Section
            headline={copy.archive.scaleHeadline}
            label={copy.archive.scaleLabel}
            lede={copy.archive.scaleLede}
          >
            <div data-split-headline="">
              <ScaleLineUp missions={missions} />
            </div>
          </Section>
        </>
      ) : (
        <p className={styles.empty}>{copy.archiveEmpty}</p>
      )}
    </div>
  );
}

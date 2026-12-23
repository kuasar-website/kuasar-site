import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import { ActionLink } from "@/components/ui/action-link";
import { Section } from "@/components/ui/section";

import { MISSION_COPY } from "./content";
import { parseMissionBody } from "./markdown";
import { MissionCutaway, MissionDrawing } from "./mission-drawing";
import { MissionLedger } from "./mission-ledger";
import { MissionProse } from "./mission-prose";
import { MissionUniqueBlock } from "./mission-unique";
import { archivePath, missionNeighbours, type MissionView } from "./model";
import { MISSION_UNIQUE } from "./unique";
import styles from "./mission-page.module.css";

/**
 * One mission. Every mission page has the same order: header, the drawing with the facts
 * ledger, the cutaway, the mission's own section, its record, the missions on either side.
 * The accent and the one unique section are what make a page that mission's
 * (docs/adr/0007). Nothing here runs in the browser: reveals and hovers are CSS.
 */
export function MissionDetail({ mission }: { readonly mission: MissionView }) {
  const copy = MISSION_COPY[mission.locale];
  const { facts } = mission;
  const parsed = parseMissionBody(
    mission.body,
    facts.gallery,
    `Mission "${mission.id}", ${mission.locale}.mdx`,
  );
  const unique = MISSION_UNIQUE[mission.id]?.[mission.locale];
  const { newer, older } = missionNeighbours(mission);
  const accent = facts.accent
    ? ({ "--mission-accent": facts.accent } as CSSProperties)
    : undefined;

  return (
    <article className={styles.page} data-kind={facts.drawing?.kind} style={accent}>
      <header className={styles.header}>
        <ActionLink href={archivePath(mission.locale)} variant="text">
          {copy.backToArchive}
        </ActionLink>

        <div className={styles.title}>
          {/* Site artwork (docs/adr/0007): a plain image, not the media-host loader. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={copy.patchAlt(mission.name)}
            className={styles.patch}
            height={480}
            src={facts.patch}
            width={480}
          />
          <div>
            <p className={styles.designation}>
              <span>{facts.year}</span>
              {facts.competition ? <span lang="en">{facts.competition}</span> : null}
              <span>{copy.statuses[facts.status]}</span>
            </p>
            <h1>{mission.name}</h1>
            <p className={styles.summary}>{mission.summary}</p>
          </div>
        </div>

        {mission.translationStatus === "incomplete" ? (
          <aside className={styles.notice}>
            <h2>{copy.incompleteTitle}</h2>
            <p>{copy.incompleteBody}</p>
            <ActionLink href={mission.alternateHref} variant="text">
              {copy.incompleteLink}
            </ActionLink>
          </aside>
        ) : null}

        <div className={styles.overview}>
          {facts.drawing ? <MissionDrawing drawing={facts.drawing} mission={mission} /> : null}
          <MissionLedger mission={mission} />
        </div>
      </header>

      {facts.drawing ? (
        <Section
          headline={copy.inside[facts.drawing.kind].headline}
          label={copy.inside[facts.drawing.kind].label}
          lede={copy.inside[facts.drawing.kind].lede}
        >
          <MissionCutaway drawing={facts.drawing} mission={mission} />
        </Section>
      ) : null}

      {unique ? (
        <Section headline={unique.headline} label={unique.label} lede={unique.lede}>
          <MissionUniqueBlock block={unique.block} locale={mission.locale} />
          <p className={styles.footnote}>{unique.note}</p>
        </Section>
      ) : null}

      <Section headline={copy.recordHeadline} label={copy.recordLabel}>
        <div className={styles.record}>
          <MissionProse parsed={parsed} />
        </div>

        {parsed.gallery.length > 0 ? (
          <div className={styles.extra}>
            <h3>{copy.galleryTitle}</h3>
            <ul className={styles.gallery}>
              {parsed.gallery.map((image) => (
                <li key={image.src}>
                  <Image alt={image.alt} fill sizes="(max-width: 48rem) 100vw, 50vw" src={image.src} />
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {facts.links.length > 0 ? (
          <div className={styles.extra}>
            <h3>{copy.linksTitle}</h3>
            <ul className={styles.links}>
              {facts.links.map((link) => (
                <li key={link.url}>
                  <ActionLink href={link.url} rel="noopener" target="_blank" variant="text">
                    {link.label}
                  </ActionLink>
                  <span>{copy.externalNotice}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </Section>

      {newer || older ? (
        <nav aria-label={copy.neighboursTitle} className={styles.neighbours}>
          {[
            { view: older, label: copy.older },
            { view: newer, label: copy.newer },
          ].map(({ view, label }) =>
            view ? (
              <Link href={view.href} key={view.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt="" height={480} loading="lazy" src={view.facts.patch} width={480} />
                <span>
                  <small>{label}</small>
                  <strong>{view.name}</strong>
                </span>
              </Link>
            ) : (
              <span key={label} />
            ),
          )}
        </nav>
      ) : null}
    </article>
  );
}

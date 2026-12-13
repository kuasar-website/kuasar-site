import Link from "next/link";
import type { CSSProperties } from "react";

import { FORM_LINKS } from "@/components/about-and-join/form-links";
import { loadEvents } from "@/components/events/content";
import { MediaImage } from "@/components/media/media-image";
import { missionViews } from "@/components/missions/model";
import { loadProjectPlatform } from "@/components/project-platform/content";
import { loadSchedule } from "@/components/schedule/content";
import { loadSummit } from "@/components/summit/content";
import { loadTimelineViews } from "@/components/timeline/content";
import { Timeline } from "@/components/timeline/timeline";
import { ActionLink, Reveal, Section } from "@/components/ui";
import { sectionPath, type Locale } from "@/lib/i18n/segments";
import { formatDate } from "@/lib/time/date";

import { HOME_COPY } from "./copy";
import styles from "./home.module.css";
import { PatchScene } from "./patch-scene/patch-scene";
import { UpcomingEvents } from "./upcoming-events";

type SectionProps = { readonly locale: Locale };

/**
 * The home page's sections, in the order the design brief gives. Each returns null
 * when it has nothing to show, and CSS counts only the ones that render.
 * All data is read at build time; nothing here depends on the current time except
 * <UpcomingEvents>, which decides in the browser.
 */

export function VisionSection({ locale }: SectionProps) {
  const copy = HOME_COPY[locale].vision;
  return (
    <Reveal>
      <Section headline={copy.headline} label={copy.label}>
        <div className={styles.vision}>
          <p className={styles.statement}>{copy.statement}</p>
          <div>
            <p>{copy.detail}</p>
            <ActionLink href={sectionPath("about", locale)} variant="text">
              {copy.link}
            </ActionLink>
          </div>
        </div>
        <ul className={styles.words}>
          {copy.words.map((word) => (
            <li key={word}>{word}</li>
          ))}
        </ul>
      </Section>
    </Reveal>
  );
}

export async function ScheduleSection({ locale }: SectionProps) {
  const events = await loadSchedule(locale);
  if (events.length === 0) return null;
  const copy = HOME_COPY[locale].schedule;
  const ordered = [...events].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  return (
    <Reveal>
      <Section headline={copy.headline} label={copy.label} lede={copy.lede}>
        <UpcomingEvents
          emptyMessage={copy.empty}
          events={ordered}
          locale={locale}
          typeLabels={copy.types}
        />
        <p className={styles.more}>
          <ActionLink href={sectionPath("schedule", locale)} variant="text">
            {copy.link}
          </ActionLink>
        </p>
      </Section>
    </Reveal>
  );
}

export async function SummitBanner({ locale }: SectionProps) {
  const { current } = await loadSummit(locale);
  if (!current) return null;
  const copy = HOME_COPY[locale].summit;
  return (
    <section className={styles.summit}>
      <div className={styles["summit-inner"]}>
        <p className={styles["summit-label"]}>
          <span />
          {copy.label}
        </p>
        <div className={styles["summit-body"]}>
          <div>
            <span aria-hidden="true" className={styles["summit-logo"]} />
            <h2 className={styles["summit-title"]} lang="en">
              Galactic Summit <span>’{String(current.year).slice(-2)}</span>
            </h2>
            <p className={styles["summit-statement"]}>{copy.statement}</p>
          </div>
          <dl className={styles["summit-facts"]}>
            {current.date ? (
              <div>
                <dt>{copy.date}</dt>
                <dd>
                  <time dateTime={current.date}>
                    {formatDate(current.date, locale, "Europe/Istanbul")}
                  </time>
                </dd>
              </div>
            ) : null}
            {current.location ? (
              <div>
                <dt>{copy.place}</dt>
                <dd lang="en">{current.location}</dd>
              </div>
            ) : null}
          </dl>
        </div>
        <ActionLink href={sectionPath("galactic-summit", locale)} variant="secondary">
          {copy.link}
        </ActionLink>
      </div>
    </section>
  );
}

export function MissionsSection({ locale }: SectionProps) {
  const missions = missionViews(locale)
    .slice()
    .sort((a, b) => b.facts.year - a.facts.year || a.name.localeCompare(b.name))
    .slice(0, 4);
  if (missions.length === 0) return null;
  const copy = HOME_COPY[locale].missions;
  return (
    <Section
      headline={copy.headline}
      id="missions"
      label={copy.label}
      lede={copy.lede}
    >
      <PatchScene className={styles.scene}>
        <ol
          className={styles.rows}
          style={{ "--rows": missions.length } as CSSProperties}
        >
          {missions.map((mission) => (
            <li className={styles.row} data-patch-row="" key={mission.id}>
              {/* Site artwork (docs/adr/0007): a plain image, not the media-host loader. */}
              <span className={styles["patch-frame"]} data-patch="">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt=""
                  className={styles.patch}
                  height={480}
                  loading="lazy"
                  src={mission.facts.patch}
                  width={480}
                />
              </span>
              <h3 className={styles["row-name"]} lang="en">
                <Link href={mission.href}>{mission.name}</Link>
              </h3>
              <dl className={styles.facts}>
                <div>
                  <dt>{copy.year}</dt>
                  <dd>{mission.facts.year}</dd>
                </div>
                {mission.facts.competition ? (
                  <div>
                    <dt>{copy.competition}</dt>
                    <dd lang="en">{mission.facts.competition}</dd>
                  </div>
                ) : null}
                <div>
                  <dt>{copy.status}</dt>
                  <dd>{copy.statuses[mission.facts.status]}</dd>
                </div>
              </dl>
              <span aria-hidden="true" className={styles["row-arrow"]}>
                →
              </span>
            </li>
          ))}
        </ol>
      </PatchScene>
      <p className={styles.more}>
        <ActionLink href={sectionPath("missions", locale)} variant="text">
          {copy.all}
        </ActionLink>
      </p>
    </Section>
  );
}

export async function EventsSection({ locale }: SectionProps) {
  const { talks } = await loadEvents(locale);
  if (talks.length === 0) return null;
  const copy = HOME_COPY[locale].events;
  const ordered = [...talks].sort((a, b) => b.eventNumber - a.eventNumber);
  const [latest, ...earlier] = ordered;
  return (
    <Reveal>
      <Section
        headline={copy.headline}
        headlineLang="en"
        id="events"
        label={copy.label}
        lede={copy.lede}
      >
        <article
          className={styles.talk}
          data-split-headline=""
          lang={latest.contentLocale}
        >
          {latest.speakerPortrait ? (
            <div className={styles.portrait}>
              <MediaImage
                aspectRatio="4 / 5"
                image={latest.speakerPortrait}
                sizes="(min-width: 64rem) 28rem, 100vw"
              />
            </div>
          ) : null}
          <div>
            <p className={styles.kicker} lang="en">
              {copy.talk(latest.eventNumber)}
              {latest.date ? (
                <>
                  {" · "}
                  <time dateTime={latest.date} lang={locale}>
                    {formatDate(latest.date, locale, "Europe/Istanbul")}
                  </time>
                </>
              ) : null}
            </p>
            <h3 className={styles.speaker}>{latest.speakerName}</h3>
            <p className={styles["talk-title"]}>{latest.title}</p>
            {latest.insight ? <p className={styles.insight}>{latest.insight}</p> : null}
          </div>
        </article>

        {earlier.length > 0 ? (
          <>
            <h3 className={styles["list-title"]}>{copy.earlier}</h3>
            <ol className={styles.talks}>
              {earlier.slice(0, 3).map((talk) => (
                <li key={talk.id} lang={talk.contentLocale}>
                  <span lang="en">{String(talk.eventNumber).padStart(2, "0")}</span>
                  <strong>{talk.speakerName}</strong>
                  <span>{talk.title}</span>
                  {talk.date ? (
                    <time dateTime={talk.date} lang={locale}>
                      {formatDate(talk.date, locale, "Europe/Istanbul")}
                    </time>
                  ) : null}
                </li>
              ))}
            </ol>
          </>
        ) : null}
        <p className={styles.more}>
          <ActionLink href={sectionPath("events", locale)} variant="text">
            {copy.link}
          </ActionLink>
        </p>
      </Section>
    </Reveal>
  );
}

export async function ProjectsSection({ locale }: SectionProps) {
  const { current, past } = await loadProjectPlatform(locale);
  const projects = [
    ...current.map((project) => ({ project, group: "current" as const })),
    ...past.map((project) => ({ project, group: "past" as const })),
  ].slice(0, 4);
  if (projects.length === 0) return null;
  const copy = HOME_COPY[locale].projects;
  return (
    <Reveal>
      <Section headline={copy.headline} label={copy.label} lede={copy.lede}>
        <ol className={styles.projects}>
          {projects.map(({ project, group }) => (
            <li key={project.id} lang={project.contentLocale}>
              <p className={styles.kicker} lang={locale}>
                {copy[group]} · {project.years}
              </p>
              <h3>{project.title}</h3>
              <p className={styles.summary}>{project.summary}</p>
            </li>
          ))}
        </ol>
        <p className={styles.more}>
          <ActionLink href={sectionPath("projects", locale)} variant="text">
            {copy.link}
          </ActionLink>
        </p>
      </Section>
    </Reveal>
  );
}

export async function TimelineSection({ locale }: SectionProps) {
  const entries = await loadTimelineViews(locale);
  if (entries.length === 0) return null;
  const copy = HOME_COPY[locale].timeline;
  return (
    <Section headline={copy.headline} label={copy.label}>
      <div className={styles.timeline}>
        <Timeline
          entries={entries}
          id="home-timeline"
          locale={locale}
          viewMoreHref={sectionPath("timeline", locale)}
        />
      </div>
    </Section>
  );
}

export function ConnectSection({ locale }: SectionProps) {
  const copy = HOME_COPY[locale].connect;
  return (
    <Reveal>
      <Section headline={copy.headline} label={copy.label}>
        <div className={styles.connect} data-split-headline="">
          {(
            [
              [copy.join, FORM_LINKS.join, "primary"],
              [copy.partner, FORM_LINKS.connect, "secondary"],
            ] as const
          ).map(([side, href, variant]) => (
            <div key={href}>
              <h3 className={styles.kicker}>{side.title}</h3>
              <p>{side.text}</p>
              <ActionLink
                aria-label={`${side.action} (${copy.newTab})`}
                href={href}
                rel="noreferrer"
                target="_blank"
                variant={variant}
              >
                {side.action}
              </ActionLink>
            </div>
          ))}
        </div>
      </Section>
    </Reveal>
  );
}

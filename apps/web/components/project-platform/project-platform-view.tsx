import type { ReactNode } from "react";
import type { Locale } from "../../lib/i18n/segments";
import type { PlatformProjectCard, ProjectPlatformData } from "../../lib/cms/project-platform-data";
import { MediaImage } from "../media/media-image";
import { MissionProse } from "../missions/mission-prose";
import { parseAnnouncementBody } from "../news/body";
import { ActionLink } from "../ui/action-link";
import { Reveal } from "../ui/reveal";
import { PROJECT_PLATFORM_COPY } from "./copy";
import styles from "./project-platform.module.css";

/**
 * The whole page (docs/redesign/DIRECTION.md, "Rows before cards"): a page head, then the
 * platform's functions and the projects as ledger rows. Sections follow the editor's
 * `projectStatus` only. A block shown in English on /tr carries `lang="en"`; interface copy
 * is always in the page locale. Without a Project Platform entry, the page keeps its heading
 * and project sections and omits the intro, the WhatsApp button and the functions.
 *
 * The WhatsApp button is the page's one primary action; Apply is the outline button, so a
 * list of open projects is not a column of orange.
 */
export function ProjectPlatformView({ locale, data }: { locale: Locale; data: ProjectPlatformData }) {
  const copy = PROJECT_PLATFORM_COPY[locale];
  const { page } = data;
  // The editor's label is in the entry's language; the default label is in the page's.
  const whatsappLabel = page?.whatsappLabel ?? copy.whatsappDefault;
  const whatsappLang = page?.whatsappLabel ? page.contentLocale : locale;
  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <p className={styles.kicker}>{copy.kicker}</p>
        <h1 className={styles.h1}>{copy.heading}</h1>
        {page && (
          <div className={styles.intro} lang={page.contentLocale}>
            <MissionProse parsed={{ blocks: parseAnnouncementBody(page.intro), gallery: [] }} />
          </div>
        )}
        {page?.whatsappUrl && (
          <div lang={whatsappLang}>
            <ActionLink
              aria-label={`${whatsappLabel} ${PROJECT_PLATFORM_COPY[whatsappLang].newTab}`}
              href={page.whatsappUrl}
              rel="noopener"
              target="_blank"
              variant="primary"
            >
              {whatsappLabel} <span aria-hidden="true">↗</span>
            </ActionLink>
          </div>
        )}
      </header>

      {page && page.features.length > 0 && (
        <Block heading={copy.functions} id="project-platform-functions" label={copy.heading}>
          <ol className={styles.features} lang={page.contentLocale}>
            {page.features.map((feature, index) => (
              <li className={styles.feature} key={index}>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </li>
            ))}
          </ol>
        </Block>
      )}

      <ProjectSection empty={copy.currentEmpty} heading={copy.current} id="project-platform-current" locale={locale} projects={data.current} />
      <ProjectSection empty={copy.pastEmpty} heading={copy.past} id="project-platform-past" locale={locale} projects={data.past} />
    </div>
  );
}

/** One numbered section: the label line, a headline, the content. One reveal each. */
function Block({ children, heading, id, label }: { children: ReactNode; heading: string; id: string; label: string }) {
  return (
    <Reveal>
      <section aria-labelledby={id} className={styles.section}>
        <p className={styles.label}><span />{label}</p>
        <h2 className={styles.heading} id={id}>{heading}</h2>
        {children}
      </section>
    </Reveal>
  );
}

type ProjectSectionProps = {
  empty: string;
  heading: string;
  id: string;
  locale: Locale;
  projects: readonly PlatformProjectCard[];
};

function ProjectSection({ empty, heading, id, locale, projects }: ProjectSectionProps) {
  return (
    <Block heading={heading} id={id} label={PROJECT_PLATFORM_COPY[locale].heading}>
      {projects.length === 0 ? (
        <p className={styles.empty}>{empty}</p>
      ) : (
        <ul className={styles.projects}>
          {projects.map((project) => (
            <li key={project.id}>
              <ProjectRow locale={locale} project={project} />
            </li>
          ))}
        </ul>
      )}
    </Block>
  );
}

/**
 * One ledger row: the years, then the title and summary, then the cover when there is one.
 * The text columns are the same in every row, so a list of rows with and without covers
 * still lines up, and a row without a cover has no empty frame. The title is CMS text and
 * is never upper-cased: an English title under lang="tr" would get a dotted İ.
 */
function ProjectRow({ locale, project }: { locale: Locale; project: PlatformProjectCard }) {
  const copy = PROJECT_PLATFORM_COPY[locale];
  return (
    <article
      className={project.coverImage ? `${styles.project} ${styles["has-cover"]}` : styles.project}
      data-project={project.id}
      lang={project.contentLocale}
    >
      {project.coverImage && (
        <div className={styles.cover}>
          <MediaImage image={project.coverImage} sizes="(min-width: 48rem) 12rem, 9rem" />
        </div>
      )}
      {/* Whole years: plain server text, never time-relative, no client state. */}
      <p className={styles.years}>{project.years}</p>
      <div className={styles.text}>
        <h3 className={styles.title}>{project.title}</h3>
        <p className={styles.summary}>{project.summary}</p>
        {project.applicationUrl && (
          <div className={styles.action} lang={locale}>
            <ActionLink
              aria-label={copy.applyName(project.title)}
              href={project.applicationUrl}
              rel="noopener"
              target="_blank"
              variant="secondary"
            >
              {copy.apply} <span aria-hidden="true">↗</span>
            </ActionLink>
          </div>
        )}
      </div>
    </article>
  );
}

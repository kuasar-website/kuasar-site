import Link from "next/link";
import { sectionPath, type Locale } from "../../lib/i18n/segments";
import type { NewsItem } from "../../lib/cms/announcements-data";
import { MediaImage } from "../media/media-image";
import { MissionProse } from "../missions/mission-prose";
import { parseAnnouncementBody } from "./body";
import { NEWS_COPY } from "./copy";
import { formatAnnouncementDate } from "./date";
import styles from "./news.module.css";

export const newsDetailPath = (locale: Locale, slug: string) => `${sectionPath("news", locale)}/${slug}`;

/** The editorial announcementDate (never publishedAt). Never time-relative: plain server text, no client state. */
function Meta({ locale, item }: { locale: Locale; item: NewsItem }) {
  const copy = NEWS_COPY[locale];
  return (
    <p className={styles.meta} lang={locale}>
      {item.pinned && <span className={styles.pinned}>{copy.pinned}</span>}
      <span>
        {copy.published}{" "}
        <time dateTime={item.announcementDate}>{formatAnnouncementDate(item.announcementDate, locale)}</time>
      </span>
    </p>
  );
}

/**
 * The list is one card per announcement: cover, date, title and excerpt. The whole card is
 * the link to the announcement's own page (the title's link is stretched over it). The body
 * is on that page, not here. Each card keeps its slug as its id, so a link to
 * `/news#slug` from before the per-announcement pages still lands on the right card.
 *
 * The cover is shown whole, never cropped: editors upload designed posters with text near
 * the edges, so it is letterboxed inside a fixed frame (news.module.css).
 */
export function NewsList({ locale, items }: { locale: Locale; items: readonly NewsItem[] }) {
  const copy = NEWS_COPY[locale];
  if (!items.length) return <p className={styles.empty}>{copy.empty}</p>;
  return (
    <ol className={styles.list}>
      {items.map((item, index) => (
        <li key={item.id}>
          <article
            id={item.slug}
            className={item.coverImage ? `${styles.card} ${styles["has-cover"]}` : styles.card}
            lang={item.contentLocale}
          >
            {item.coverImage && (
              <div className={styles.cover}>
                <MediaImage image={item.coverImage} eager={index === 0} sizes="(min-width: 48rem) 20rem, calc(100vw - 2.5rem)" />
              </div>
            )}
            <div className={styles.text}>
              <Meta locale={locale} item={item} />
              <h2 className={styles.title}>
                <Link className={styles.link} href={newsDetailPath(locale, item.slug)}>{item.title}</Link>
              </h2>
              {item.excerpt && <p className={styles.excerpt}>{item.excerpt}</p>}
            </div>
          </article>
        </li>
      ))}
    </ol>
  );
}

/** One announcement on its own page: date, title, excerpt, then the cover beside the body. */
export function NewsArticle({ locale, item, backHref }: { locale: Locale; item: NewsItem; backHref: string }) {
  const blocks = parseAnnouncementBody(item.body);
  return (
    <article className={styles.detail} lang={item.contentLocale}>
      <header className={styles["detail-head"]}>
        <p className={styles.kicker} lang={locale}>
          <Link className={styles.back} href={backHref}>← {NEWS_COPY[locale].back}</Link>
        </p>
        <Meta locale={locale} item={item} />
        <h1 className={styles["detail-title"]}>{item.title}</h1>
        {item.excerpt && <p className={styles.lead}>{item.excerpt}</p>}
      </header>
      <div className={item.coverImage && blocks.length ? `${styles.main} ${styles.split}` : styles.main}>
        {item.coverImage && (
          <div className={styles["detail-cover"]}>
            <MediaImage image={item.coverImage} eager sizes="(min-width: 64rem) 28rem, calc(100vw - 2.5rem)" />
          </div>
        )}
        {blocks.length > 0 && (
          <div className={styles.body}>
            <MissionProse parsed={{ blocks, gallery: [] }} />
          </div>
        )}
      </div>
    </article>
  );
}

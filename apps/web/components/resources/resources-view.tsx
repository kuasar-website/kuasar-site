import type { ResourceItem } from "../../lib/cms/resources";
import type { Locale } from "../../lib/i18n/segments";
import actionStyles from "../ui/action-link.module.css";
import { RESOURCES_COPY } from "./copy";
import styles from "./resources.module.css";

/** "2.4 MB" / "2,4 MB", or "380 KB". Strapi reports kilobytes. */
function fileSize(sizeKb: number, locale: Locale) {
  const megabytes = sizeKb >= 1024;
  const value = new Intl.NumberFormat(locale, { maximumFractionDigits: megabytes ? 1 : 0 }).format(megabytes ? sizeKb / 1024 : sizeKb);
  return `${value} ${megabytes ? "MB" : "KB"}`;
}

/** Server-rendered and static: no client component, and nothing that moves but the link's hover. */
export function ResourcesView({ locale, resources }: { locale: Locale; resources: readonly ResourceItem[] }) {
  const copy = RESOURCES_COPY[locale];
  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <p className={styles.kicker}>{copy.kicker}</p>
        <h1 className={styles.h1}>{copy.heading}</h1>
        <p className={styles.intro}>{copy.intro}</p>
      </header>
      {resources.length === 0 ? (
        <p className={styles.empty}>{copy.empty}</p>
      ) : (
        <ul className={styles.rows}>
          {resources.map((resource) => (
            <li key={resource.id}>
              <article className={styles.row} data-resource={resource.id}>
                <p className={styles.meta}>
                  <span>{resource.format}</span>
                  {resource.sizeKb !== null && <span>{fileSize(resource.sizeKb, locale)}</span>}
                  {resource.contentLocale !== locale && <span>{copy.inEnglish}</span>}
                </p>
                {/* The text is in the file's language, which on /tr may be English. */}
                <div className={styles.text} lang={resource.contentLocale}>
                  <h2 className={styles.title}>{resource.title}</h2>
                  <p className={styles.description}>{resource.description}</p>
                </div>
                {/* A plain link to the file on the media host: never next/link, which would prefetch it. */}
                <a
                  aria-label={copy.downloadName(resource.title, resource.format)}
                  className={`${actionStyles.action} ${actionStyles.secondary}`}
                  href={resource.href}
                  rel="noopener"
                  target="_blank"
                >
                  <span>{copy.download} <span aria-hidden="true">↓</span></span>
                </a>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

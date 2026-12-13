import Link from "next/link";
import type { ReactElement, ReactNode } from "react";
import { sectionPath, type Locale } from "../../lib/i18n/segments";
import type { MediaImageData } from "../../lib/media/image";
import type { SummitData, SummitEdition } from "../../lib/summit/data";
import { SUMMIT_TIME_ZONE } from "../../lib/summit/time";
import { formatDate } from "../../lib/time/date";
import { ActionLink } from "../ui/action-link";
import { Reveal } from "../ui/reveal";
import { SUMMIT_COPY } from "./copy";
import { SponsorshipPdfLink } from "./sponsorship-pdf-link";
import { BeforeSummitDay, SummitDayBadge, UntilSummitDayEnds } from "./summit-day-badge";
import styles from "./summit.module.css";

/**
 * How an image is drawn. Production passes MediaImage (components/summit/content.tsx);
 * tests pass a plain <img>. Either way the data came from toMediaImage.
 */
export type RenderImage = (image: MediaImageData, options: { sizes: string; aspectRatio?: string; eager?: boolean }) => ReactElement;

/** Every published edition, newest year first, whichever one is current. */
export const editionsOf = (data: SummitData): SummitEdition[] =>
  [data.current, ...data.others].filter((edition) => edition !== null).sort((a, b) => b.year - a.year);
export const editionPath = (locale: Locale, year: number) => `${sectionPath("galactic-summit", locale)}/${year}`;

const Brand = ({ year }: { year: number }) => <span><span lang="en">Galactic Summit</span> {year}</span>;

function Facts({ edition, locale, large = false }: { edition: SummitEdition; locale: Locale; large?: boolean }) {
  const copy = SUMMIT_COPY[locale];
  return <dl className={styles.facts} data-large={large || undefined}>
    <div>
      <dt>{copy.dateLabel}</dt>
      <dd>
        {edition.date
          ? <time dateTime={edition.date}>{formatDate(edition.date, locale, SUMMIT_TIME_ZONE)}</time>
          : copy.noDate}
        <SummitDayBadge date={edition.date} locale={locale} />
      </dd>
    </div>
    {edition.location && <div><dt>{copy.locationLabel}</dt><dd>{edition.location}</dd></div>}
  </dl>;
}

/** One numbered section of the Summit room: the label line, a headline, the content. */
function Block({ id, label, headline, children }: { id: string; label: ReactNode; headline: string; children: ReactNode }) {
  return <Reveal><section className={styles.section} aria-labelledby={id}>
    <p className={styles.label}><span />{label}</p>
    <h2 id={id} className={styles.heading}>{headline}</h2>
    {children}
  </section></Reveal>;
}

/**
 * /galactic-summit: what the Summit is, then every edition as a row with the emblem and a
 * summary. Each row opens that year's own page. Zero, one and many editions are all a
 * finished page; nothing here names a year in code.
 */
export function SummitIndexView({ locale, data }: { locale: Locale; data: SummitData }) {
  const copy = SUMMIT_COPY[locale];
  const editions = editionsOf(data);
  return <div className={styles.room}>
    <header className={styles.head}>
      <span className={styles.mark} aria-hidden="true" />
      <div className={styles.intro}>
        <p className={styles.kicker}>{copy.kicker}</p>
        <h1 className={styles.title} lang="en">Galactic Summit</h1>
        <p className={styles.lede}>{copy.intro}</p>
      </div>
    </header>
    <section className={styles.section} aria-labelledby="summit-editions">
      <p className={styles.label}><span /><span lang="en">Galactic Summit</span></p>
      <h2 id="summit-editions" className={styles.heading}>{copy.editions}</h2>
      {editions.length === 0
        ? <p className={styles.empty}>{copy.empty}</p>
        : <ol className={styles.editions}>
          {editions.map((edition) => <li key={edition.id} className={styles.row}>
            <span className={styles["row-mark"]} aria-hidden="true" />
            <h3 className={styles["row-title"]}>
              <Link href={editionPath(locale, edition.year)}><Brand year={edition.year} /></Link>
            </h3>
            <Facts edition={edition} locale={locale} />
            {edition.purpose && <p className={styles["row-summary"]} lang={edition.contentLocale}>{edition.purpose}</p>}
            <span className={styles["row-arrow"]} aria-hidden="true">→</span>
          </li>)}
        </ol>}
    </section>
  </div>;
}

/**
 * /galactic-summit/<year>: one layout for every year, in the order of the design brief
 * (date and place, purpose, speakers, programme, sponsors, photos, contact). Per-year
 * variation is only data-accent, data-treatment and the background image (ADR 0002
 * decision 7). Sponsor names and logos are deliberately absent: the data never contains them.
 */
export function SummitEditionView({ locale, edition, renderImage }: { locale: Locale; edition: SummitEdition; renderImage: RenderImage }) {
  const copy = SUMMIT_COPY[locale];
  const text = edition.contentLocale;
  const label = <Brand year={edition.year} />;
  const soon = <p className={styles.soon}>{copy.registrationSoon}</p>;
  const register = edition.registrationUrl && <ActionLink variant="primary" href={edition.registrationUrl} target="_blank" rel="noopener"
    aria-label={copy.registerName(edition.year)}>{copy.register} <span aria-hidden="true">↗</span></ActionLink>;
  return <div className={styles.room} data-accent={edition.accentToken}>
    <header className={styles.head}>
      <span className={styles.mark} aria-hidden="true" />
      <div className={styles.intro}>
        <Link className={styles.back} href={sectionPath("galactic-summit", locale)}>
          <span aria-hidden="true">←</span> {copy.allEditions}
        </Link>
        <h1 className={styles.title}><Brand year={edition.year} /></h1>
        <span className={styles.rule} aria-hidden="true" />
        <Facts edition={edition} locale={locale} large />
        {edition.purpose && <p className={styles.lede} lang={text}>{edition.purpose}</p>}
        <div className={styles.actions}>
          {/* Neither registering nor "opens soon" makes sense after the day. Without a date both are plain facts. */}
          {edition.date === null
            ? register || soon
            : register
              ? <UntilSummitDayEnds date={edition.date}>{register}</UntilSummitDayEnds>
              : <BeforeSummitDay date={edition.date}>{soon}</BeforeSummitDay>}
          {edition.sponsorshipPdf && <SponsorshipPdfLink href={edition.sponsorshipPdf}
            label={copy.partner} accessibleName={copy.partnerName} />}
        </div>
      </div>
    </header>

    {(edition.backgroundImage || edition.heroTreatment === "gradient") && <div className={styles.frame} data-treatment={edition.heroTreatment}>
      {edition.backgroundImage && renderImage(edition.backgroundImage, { sizes: "(min-width: 80rem) 80rem, 100vw", aspectRatio: "auto", eager: true })}
    </div>}

    {edition.speakers.length > 0 && <Block id="summit-speakers" label={label} headline={copy.speakers}>
      <ul className={styles.speakers}>
        {edition.speakers.map((speaker, i) => <li key={i}>
          {speaker.portrait && <span className={styles.portrait}>{renderImage(speaker.portrait, { sizes: "(min-width: 64rem) 18rem, 50vw", aspectRatio: "4 / 5" })}</span>}
          <span className={styles.name}>{speaker.name}</span>
          {speaker.role && <span className={styles.role}>{speaker.role}</span>}
        </li>)}
      </ul>
    </Block>}

    {edition.programme.length > 0 && <Block id="summit-programme" label={label} headline={copy.programme}>
      <ol className={styles.programme} lang={text}>
        {edition.programme.map((item, i) => <li key={i}>
          <span className={styles.time}>{item.time}</span>
          <span className={styles["item-body"]}>
            {item.title && <span className={styles["item-title"]}>{item.title}</span>}
            {item.description && <span className={styles.description}>{item.description}</span>}
          </span>
        </li>)}
      </ol>
    </Block>}

    <Block id="summit-sponsors" label={label} headline={copy.sponsors}>
      <div className={styles.sponsors}>
        <ul className={styles.slots} aria-hidden="true">{[0, 1, 2, 3].map((slot) => <li key={slot} />)}</ul>
        <p className={styles.note}>{copy.sponsorsNote}</p>
      </div>
    </Block>

    {edition.photos.length > 0 && <Block id="summit-photos" label={label} headline={copy.photos}>
      <ul className={styles.photos}>
        {edition.photos.map((photo) => <li key={photo.id}><figure>
          {renderImage(photo.image, { sizes: "(min-width: 48rem) 33vw, 100vw" })}
        </figure></li>)}
      </ul>
    </Block>}

    {edition.contactAddress && <Block id="summit-contact" label={label} headline={copy.contact}>
      <p className={styles.contact} lang={text}>{edition.contactAddress}</p>
    </Block>}
  </div>;
}

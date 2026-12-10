import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Wordmark } from "@/components/hero/wordmark";
import { Reveal } from "@/components/ui";
import { LOCALES } from "@/lib/i18n/segments";

import { PREVIEW_COPY } from "./copy";
import { previewFonts } from "./fonts";
import { PairSwitcher } from "./pair-switcher";
import { PAIRINGS } from "./pairs";
import styles from "./preview.module.css";
import { Quasar } from "./quasar";

// PROTOTYPE for Checkpoint 1 of the redesign (docs/redesign/DIRECTION.md). Everything
// for it lives in this folder and in public/redesign-preview/, so it can be deleted in
// one go once the real pages are built. Nothing else on the site imports from here.

export const metadata: Metadata = {
  title: "Redesign preview | KUASAR",
  robots: { index: false, follow: false },
};

// The current site shell wraps every route. This page shows the proposed header, so it
// hides the current one. A prototype shortcut, not a pattern to copy.
const HIDE_CURRENT_SHELL = `
  body:has([data-redesign-preview]) > div > header,
  body:has([data-redesign-preview]) > div > footer { display: none; }
  html[data-bare] [data-preview], html[data-bare] [data-hero-text] { visibility: hidden; }
`;

const SWATCHES = [
  ["canvas", "--canvas", "ORIJIN-3C48 sky"],
  ["surface", "--surface", ""],
  ["graphite", "--raised", ""],
  ["smoke", "--inset", ""],
  ["ink", "--ink", "ORIJIN-3C273 cream"],
  ["orbital blue", "--orbit", "Summit sky"],
  ["nebula", "--nebula", "ORIJIN-3C273 wrap"],
  ["fire", "--fire", "Sticker red, TANK orange"],
  ["summit gold", "--gold", "Summit emblem"],
] as const;

type PreviewPageProps = {
  readonly params: Promise<{ readonly locale: string }>;
};

function Arrow() {
  return (
    <span aria-hidden="true" className={styles.arrow}>
      →
    </span>
  );
}

function SectionHead({
  number,
  label,
  headline,
  lede,
}: {
  readonly number: string;
  readonly label: string;
  readonly headline: string;
  readonly lede?: string;
}) {
  return (
    <header>
      <p className={styles["section-label"]}>
        <span>{number}</span>
        {label}
      </p>
      <h2 className={styles.headline}>{headline}</h2>
      {lede ? <p className={styles.lede}>{lede}</p> : null}
    </header>
  );
}

export default async function RedesignPreviewPage({ params }: PreviewPageProps) {
  const { locale: rawLocale } = await params;
  const locale = LOCALES.find((candidate) => candidate === rawLocale);
  if (!locale) notFound();

  const copy = PREVIEW_COPY[locale];

  return (
    <div className={`${styles.preview} ${previewFonts}`} data-redesign-preview>
      <style>{HIDE_CURRENT_SHELL}</style>
      <PairSwitcher label={copy.system.type} />

      <header className={styles.top} data-preview>
        <div className={`${styles.container} ${styles["top-inner"]}`}>
          <Link aria-label="KUASAR" className={styles["top-mark"]} href={`/${locale}`}>
            <Wordmark />
          </Link>
          <nav className={styles["top-nav"]}>
            {copy.nav.map((item) => (
              <a href="#system" key={item}>
                {item}
              </a>
            ))}
            <a className={styles["top-alumni"]} href="#system">
              {copy.alumni}
            </a>
          </nav>
          <div className={styles["top-end"]}>
            <p className={styles["locale-switch"]}>
              <Link aria-current={locale === "tr" ? "true" : undefined} href="/tr/redesign-preview">
                TR
              </Link>
              <span aria-hidden="true">/</span>
              <Link aria-current={locale === "en" ? "true" : undefined} href="/en/redesign-preview">
                EN
              </Link>
            </p>
            <a className={`${styles.button} ${styles.primary} ${styles.compact}`} href="#system">
              {copy.join}
            </a>
          </div>
        </div>
      </header>

      <section aria-label="KUASAR" className={styles.hero}>
        <Quasar />
        <div className={`${styles.container} ${styles["hero-body"]}`} data-hero-text>
          <h1 aria-label="KUASAR" className={styles["hero-mark"]}>
            <Wordmark />
          </h1>
          <p className={styles["hero-sub"]} lang="en">
            {copy.subtitle}
          </p>
          <p className={styles["hero-lede"]}>{copy.lede}</p>
          <div className={styles["hero-actions"]}>
            <a className={`${styles.button} ${styles.primary}`} href="#missions">
              {copy.explore}
              <Arrow />
            </a>
            <a className={`${styles.button} ${styles.secondary}`} href="#system">
              {copy.partner}
            </a>
          </div>
        </div>
        <div className={`${styles.container} ${styles.telemetry}`} data-hero-text>
          <span>41.205° N 29.072° E</span>
          <span>
            {copy.scroll} <span aria-hidden="true">↓</span>
          </span>
          <span className={styles["telemetry-next"]}>01 — {copy.vision.label}</span>
        </div>
      </section>

      <section className={`${styles.container} ${styles.section}`}>
        <Reveal>
          <SectionHead
            headline={copy.vision.headline}
            label={`${copy.vision.label} · ${copy.vision.since}`}
            number="01"
          />
          <div className={styles.vision}>
            <p className={styles.statement}>{copy.vision.statement}</p>
            <div>
              <p>{copy.vision.detail}</p>
              <a className={styles["text-link"]} href="#system">
                {copy.vision.link}
                <Arrow />
              </a>
            </div>
          </div>
          <ul className={styles.words}>
            {copy.vision.words.map((word) => (
              <li key={word}>{word}</li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className={`${styles.container} ${styles.section}`} id="missions">
        <Reveal>
          <SectionHead
            headline={copy.missions.headline}
            label={copy.missions.label}
            lede={copy.missions.lede}
            number="02"
          />
        </Reveal>
        <ol className={styles.rows}>
          {copy.missions.rows.map((mission) => (
            <li className={styles.row} key={mission.name}>
              {/* eslint-disable-next-line @next/next/no-img-element -- prototype artwork in /public */}
              <img
                alt=""
                className={styles.patch}
                height={480}
                loading="lazy"
                src={`/redesign-preview/patch-${mission.patch}.webp`}
                width={480}
              />
              <h3 className={styles["row-name"]} lang="en">
                {mission.name}
              </h3>
              <dl className={styles.facts}>
                {mission.facts.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <a className={styles["text-link"]} href="#missions">
                {copy.missions.details}
                <Arrow />
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${styles.container} ${styles.section}`} id="system">
        <Reveal>
          <SectionHead
            headline={copy.system.headline}
            label={copy.system.label}
            lede={copy.system.lede}
            number="03"
          />
        </Reveal>

        <div className={styles.specimen}>
          <h3 className={styles["specimen-title"]}>
            {copy.system.type} · {copy.system.proposed}
          </h3>
          <div className={styles["specimen-main"]}>
            <p className={styles.headline}>{copy.system.headlineSample}</p>
            <p className={styles["label-sample"]}>{copy.system.labelSample}</p>
            <p className={styles["body-sample"]}>{copy.system.bodySample}</p>
          </div>

          <h3 className={styles["specimen-title"]}>{copy.system.alternatives}</h3>
          <ol className={styles.pairings}>
            {PAIRINGS.map((pair) => (
              <li key={pair.id} style={pair.vars as CSSProperties}>
                <p className={styles["pairing-name"]}>
                  <strong>{pair.id}</strong> {pair.name}
                  <small>{pair.note}</small>
                </p>
                <p className={styles["section-label"]}>
                  <span>02</span>
                  {copy.missions.label} · {copy.system.labelSample}
                </p>
                <p className={styles.headline}>{copy.system.headlineSample}</p>
                <p className={styles["row-name"]} lang="en">
                  ORIJIN-3C273
                </p>
              </li>
            ))}
          </ol>

          <h3 className={styles["specimen-title"]}>{copy.system.colour}</h3>
          <ul className={styles.swatches}>
            {SWATCHES.map(([name, variable, source]) => (
              <li key={name}>
                <span style={{ background: `var(${variable})` }} />
                <strong>{name}</strong>
                <small>{source}</small>
              </li>
            ))}
          </ul>

          <h3 className={styles["specimen-title"]}>{copy.system.actions}</h3>
          <div className={styles["hero-actions"]}>
            <a className={`${styles.button} ${styles.primary}`} href="#system">
              {copy.system.primary}
              <Arrow />
            </a>
            <a className={`${styles.button} ${styles.secondary}`} href="#system">
              {copy.system.secondary}
            </a>
            <a className={styles["text-link"]} href="#system">
              {copy.system.text}
              <Arrow />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

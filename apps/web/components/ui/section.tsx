import type { ReactNode } from "react";

import styles from "./section.module.css";

type SectionProps = {
  readonly children?: ReactNode;
  readonly label: string;
  readonly headline: string;
  readonly lede?: string;
  readonly id?: string;
  /** Set when the headline is not in the page's language (a brand name, for example). */
  readonly headlineLang?: string;
};

/**
 * The one section pattern of the site (docs/redesign/DIRECTION.md, "Layout system"):
 * a label over a hairline, numbered by a CSS counter so only rendered sections count, a large headline, an optional short lede.
 */
export function Section({
  children,
  label,
  headline,
  lede,
  id,
  headlineLang,
}: SectionProps) {
  return (
    <section className={styles.section} id={id}>
      <header>
        <p className={styles.label}>
          <span />
          {label}
        </p>
        <h2 className={styles.headline} lang={headlineLang}>
          {headline}
        </h2>
        {lede ? <p className={styles.lede}>{lede}</p> : null}
      </header>
      {children}
    </section>
  );
}

import type { ReactElement } from "react";

import styles from "./hero.module.css";
import { Quasar } from "./quasar";

type HeroProps = {
  locale: "en" | "tr";
  /** The primary action, with its real localized destination and label. */
  primaryAction: ReactElement;
  /** The secondary action, with its real destination and label. */
  secondaryAction: ReactElement;
};

const copy = {
  en: {
    lede: "Students at Koç University who design, build and fly rockets, and bring the people of spaceflight to campus.",
    scroll: "Scroll",
    next: "01 — Mission & Vision",
  },
  tr: {
    lede: "Roket tasarlayan, üreten ve uçuran; uzay alanında çalışanları kampüste öğrencilerle buluşturan Koç Üniversitesi öğrencileri.",
    scroll: "Kaydır",
    next: "01 — Misyon & Vizyon",
  },
} as const;

/**
 * The home hero. Everything here is server-rendered and complete without JavaScript:
 * the title, the text, both actions and a static picture. The quasar animation is
 * an enhancement that <Quasar> starts only for visitors who should get motion
 * (docs/adr/0006-motion-and-budgets.md).
 */
export function Hero({ locale, primaryAction, secondaryAction }: HeroProps) {
  const text = copy[locale];
  return (
    <section aria-label="KUASAR" className={styles.hero} lang={locale}>
      <Quasar />
      <div className={styles.body}>
        <h1 aria-label="KUASAR" className={styles.title}>
          {[..."KUASAR"].map((letter, index) => (
            <span aria-hidden="true" key={index}>
              {letter}
            </span>
          ))}
        </h1>
        <p className={styles.subtitle} lang="en">
          Koç University Association of Space &amp; Rocketry
        </p>
        <p className={styles.lede}>{text.lede}</p>
        <div className={styles.actions}>
          {primaryAction}
          {secondaryAction}
        </div>
      </div>
      <div className={styles.telemetry}>
        <span>41.205° N 29.072° E</span>
        <span>
          {text.scroll} <span aria-hidden="true">↓</span>
        </span>
        <span className={styles.next}>{text.next}</span>
      </div>
    </section>
  );
}

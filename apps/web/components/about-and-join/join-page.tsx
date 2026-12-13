import { Reveal, Section } from "@/components/ui";
import type { Locale } from "@/lib/i18n/segments";

import { JOIN_COPY } from "./content";
import { ExternalAction } from "./external-action";
import { FORM_LINKS } from "./form-links";
import styles from "./page.module.css";
import { Teams } from "./teams";

type JoinPageProps = {
  readonly locale: Locale;
};

export function JoinPage({ locale }: JoinPageProps) {
  const copy = JOIN_COPY[locale];

  return (
    <article>
      <header className={styles.head}>
        <p className={styles.kicker}>{copy.kicker}</p>
        <h1 className={styles.h1}>{copy.title}</h1>
        <p className={styles.introduction}>{copy.introduction}</p>
      </header>

      <Reveal>
        <Section headline={copy.structure.headline} label={copy.structure.label} lede={copy.structure.lede}>
          <Teams locale={locale} />
        </Section>
      </Reveal>

      <div className={styles.closing}>
        <ExternalAction
          accessibleLabel={copy.action.accessibleLabel}
          body={copy.action.body}
          heading={copy.action.heading}
          href={FORM_LINKS.join}
          label={copy.action.label}
          notice={copy.action.externalNotice}
        />
      </div>
    </article>
  );
}

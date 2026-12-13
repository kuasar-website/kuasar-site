import { ActionLink, Reveal, Section } from "@/components/ui";
import { sectionPath, type Locale } from "@/lib/i18n/segments";

import { ABOUT_COPY } from "./content";
import { ExternalAction } from "./external-action";
import { FORM_LINKS } from "./form-links";
import styles from "./page.module.css";
import { Teams } from "./teams";

type AboutPageProps = {
  readonly locale: Locale;
};

export function AboutPage({ locale }: AboutPageProps) {
  const copy = ABOUT_COPY[locale];

  return (
    <article>
      <header className={styles.head}>
        <p className={styles.kicker}>{copy.kicker}</p>
        <h1 className={styles.h1}>{copy.title}</h1>
      </header>

      <Reveal>
        <Section headline={copy.mission.headline} label={copy.mission.label}>
          <div className={styles.mission}>
            <div className={styles.prose}>
              {copy.mission.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <ul className={styles.words}>
              {copy.mission.words.map((word) => (
                <li key={word}>{word}</li>
              ))}
            </ul>
          </div>
        </Section>
      </Reveal>

      <Reveal>
        <Section headline={copy.story.headline} label={copy.story.label}>
          <ol className={styles.steps}>
            {copy.story.steps.map((step) => (
              <li className={styles.step} key={step.when}>
                <p className={styles.when}>{step.when}</p>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </Section>
      </Reveal>

      <Reveal>
        <Section headline={copy.structure.headline} label={copy.structure.label} lede={copy.structure.lede}>
          <Teams locale={locale} />
          <p className={styles.more}>
            <ActionLink href={sectionPath("join", locale)} variant="text">
              {copy.structure.joinLink}
            </ActionLink>
          </p>
        </Section>
      </Reveal>

      <div className={styles.closing}>
        <ExternalAction
          accessibleLabel={copy.action.accessibleLabel}
          body={copy.action.body}
          heading={copy.action.heading}
          href={FORM_LINKS.connect}
          label={copy.action.label}
          notice={copy.action.externalNotice}
        />
      </div>
    </article>
  );
}

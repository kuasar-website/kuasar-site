import type { Alumnus } from "../../lib/cms/people";
import type { Locale } from "../../lib/i18n/segments";
import type { Patch } from "./content";
import { PEOPLE_COPY } from "./copy";
import { PatchLegend, PersonPatches } from "./patches";
import styles from "./people.module.css";

/** One flat list, set large and run together like the credits of a film. */
export function AlumniView({ locale, alumni, patches }: { readonly locale: Locale; readonly alumni: readonly Alumnus[]; readonly patches: readonly Patch[] }) {
  const copy = PEOPLE_COPY[locale];
  const shown = new Set(alumni.flatMap(({ missions }) => missions));
  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <p className={styles.label}>{copy.alumni.kicker}</p>
        <h1 className={styles.h1}>{copy.alumni.heading}</h1>
        {alumni.length > 0 && (
          <div className={styles.lead}>
            <p className={styles.intro}>{copy.alumni.intro}</p>
            <PatchLegend locale={locale} patches={patches.filter(({ id }) => shown.has(id))} />
          </div>
        )}
      </header>
      {alumni.length === 0 ? (
        <p className={styles.empty}>{copy.alumni.empty}</p>
      ) : (
        <ul className={styles.credits} role="list">
          {alumni.map((person) => (
            <li data-person={person.id} key={person.id}>
              {person.linkedinUrl ? (
                <a href={person.linkedinUrl} rel="noopener noreferrer" target="_blank">
                  <span lang="tr">{person.name}</span>
                  <span className={styles.hidden}> ({copy.linkedin})</span>
                </a>
              ) : (
                <span lang="tr">{person.name}</span>
              )}
              <PersonPatches locale={locale} missions={person.missions} patches={patches} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
